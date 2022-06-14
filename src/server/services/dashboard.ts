import { getRepository } from 'typeorm';
import * as correlator from 'correlation-id';
import currencyjs from 'currency.js';

import { Investor } from '../../db/entity/Investor';
import { Participation } from '../../db/entity/Participation';
import { Project } from '../../db/entity/Project';
import { getChain } from '../../shared/chainId';
import { callProjectContract, ContractMethod } from '../../shared/contract';
import { Dashboard } from '../../shared/interfaces';
import { generateS3Path } from './generateS3Path';

import { logger } from '../../shared/logger';
import { getPrecision } from '../../shared/getPrecision';

const log = logger(__filename);

export const getDashboard = async (
  wallet: string,
  network: Project['network'],
): Promise<{ active: Dashboard[]; finished: Dashboard[] }> => {
  const $log = log.child({ traceId: correlator.getId(), method: 'getDashboard' });
  $log.trace(
    {
      props: {
        wallet,
        network,
      },
    },
    'getDashboard',
  );

  const investor = await getRepository(Investor).findOne({ where: { wallet: wallet } });

  if (!investor) return { active: [], finished: [] };

  let participations = await getRepository(Participation).find({
    where: { investorId: investor.id },
    relations: ['sale', 'sale.project'],
    order: { createdAt: 'ASC' },
  });

  participations = participations.filter((x) => x.sale.project.network === network);

  const finished: Dashboard[] = [];
  const active: Dashboard[] = [];

  for (const participation of participations) {
    if (participation.sale.vesting.length === 0) continue;

    const sale: Dashboard = {
      previewImage: generateS3Path(participation.sale.headImage || participation.sale.project.previewImage),
      projectName: participation.sale.project.projectName,
      tokenSymbol: participation.sale.project.tokenSymbol,
      boughtAllocation: participation.boughtAllocation,
      claimedAllocation: participation.claimedAllocation,
      nextClaimDate: new Date(participation.sale.vesting[participation.sale.vesting.length - 1]),
      pricePerToken: participation.sale.pricePerToken,
      projectAddress: participation.sale.project.projectAddress,
      projectCurrency: participation.sale.project.projectCurrency as string,
      saleId: participation.saleId.toString(),
      availableClaim: 0,
      isNft: participation.sale.project.projectType === 'INO',
    };

    const precision = getPrecision(participation.sale.minTokenPart);

    if (participation.boughtAllocation === participation.claimedAllocation) {
      sale.boughtAllocation = currencyjs(participation.boughtAllocation, { precision }).multiply(
        participation.sale.minTokenPart,
      ).value;

      sale.claimedAllocation = sale.boughtAllocation;
      finished.push(sale);
    } else {
      let claimablePercentage = 0;

      for (let i = 1; i < participation.sale.vesting.length; i += 2) {
        if (new Date() >= new Date(participation.sale.vesting[i])) {
          claimablePercentage += participation.sale.vesting[i - 1];
        } else {
          sale.nextClaimDate = new Date(participation.sale.vesting[i]);
          break;
        }
      }

      sale.availableClaim = (sale.boughtAllocation * claimablePercentage) / 100 - sale.claimedAllocation;

      if (sale.availableClaim > 0) {
        const node = getChain(participation.sale.project.network);

        const participantInfo = await callProjectContract(
          {
            contract: participation.sale.project.projectAddress,
            method: ContractMethod.getTokenSaleParticipantInfo,
            params: {
              $1saleId: participation.saleId.toString(),
              $2wallet: wallet,
            },
          },
          'call',
          node.node,
          participation.sale.project.projectType === 'INO',
        );

        const boughtAllocation = participantInfo[0];

        const claimedAllocation = participantInfo[1];

        sale.availableClaim = currencyjs((boughtAllocation * claimablePercentage) / 100 - claimedAllocation, {
          precision,
        }).multiply(participation.sale.minTokenPart).value;

        if (sale.claimedAllocation < claimedAllocation) {
          await getRepository(Participation).update(participation.id, { claimedAllocation });

          if (sale.boughtAllocation === Number(claimedAllocation)) {
            sale.claimedAllocation = currencyjs(claimedAllocation, { precision }).multiply(
              participation.sale.minTokenPart,
            ).value;
            finished.push(sale);
            continue;
          }
        }

        sale.claimedAllocation = currencyjs(claimedAllocation, { precision }).multiply(
          participation.sale.minTokenPart,
        ).value;
        sale.boughtAllocation = currencyjs(boughtAllocation, { precision }).multiply(
          participation.sale.minTokenPart,
        ).value;

        active.push(sale);
        continue;
      }

      sale.claimedAllocation = currencyjs(sale.claimedAllocation, { precision }).multiply(
        participation.sale.minTokenPart,
      ).value;
      sale.boughtAllocation = currencyjs(sale.boughtAllocation, { precision }).multiply(
        participation.sale.minTokenPart,
      ).value;

      active.push(sale);
    }
  }

  return {
    finished: finished.sort((a, b) => a.nextClaimDate.getTime() - b.nextClaimDate.getTime()),
    active: active
      .sort((a, b) => a.nextClaimDate.getTime() - b.nextClaimDate.getTime())
      .sort((a, b) => b.availableClaim - a.availableClaim),
  };
};
