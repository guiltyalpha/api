import currencyjs from 'currency.js';
import { getRepository } from 'typeorm';

import { Investor, Participation, Project } from '../../../db/entity';
import { VestingItem } from '../../../db/entity/Sale';
import { getPrecision } from '../../../shared/getPrecision';
import { DashboardSale } from '../../../shared/interfaces';
import { generateS3Path } from '../generateS3Path';
import { getParticipationInfo, getParticipationsInNetwork } from './participation';

export const getDashboardAllocatedSales = async (investor: Investor, network: Project['network'], wallet: string) => {
  const finished: DashboardSale[] = [];
  const active: DashboardSale[] = [];

  const participations = await getParticipationsInNetwork(investor.id, network);

  for (const participation of participations) {
    if (isSaleWithoutVesting(participation.sale.vesting)) continue;

    const sale = getDashboardSaleFromParticipation(participation);
    const precision = getPrecision(participation.sale.minTokenPart);

    if (isBoughtEaqulClaimedAllocation(participation)) {
      finished.push(setBoughtEaqulClaimedAllocation(participation, sale, precision));
      continue;
    }

    let claimablePercentage = 0;

    for (let i = 0; i < participation.sale.vesting.length; i += 1) {
      if (new Date() >= new Date(participation.sale.vesting[i].claimDate)) {
        claimablePercentage += participation.sale.vesting[i].percentage;
      } else {
        sale.nextClaimDate = new Date(participation.sale.vesting[i].claimDate);
        break;
      }
    }

    sale.availableClaim = (sale.boughtAllocation * claimablePercentage) / 100 - sale.claimedAllocation;
    if (isNftProject(participation.sale.project)) {
      sale.availableClaim = Math.floor(sale.availableClaim);
    }

    if (isAvaliableClaime(sale)) {
      const participantInfo = await getParticipationInfo(participation, wallet);
      const boughtAllocation = participantInfo[0];
      const claimedAllocation = participantInfo[1];

      const availableClaim = (boughtAllocation * claimablePercentage) / 100 - claimedAllocation;

      sale.availableClaim = isNftProject(participation.sale.project)
        ? Math.floor(availableClaim)
        : currencyjs(sale.availableClaim, {
            precision,
          }).multiply(participation.sale.minTokenPart).value;

      if (isAllAllocationClaimed(sale, claimedAllocation)) {
        await getRepository(Participation).update(participation.id, { claimedAllocation });

        if (sale.boughtAllocation === Number(claimedAllocation)) {
          sale.claimedAllocation = currencyjs(claimedAllocation, { precision }).multiply(
            participation.sale.minTokenPart,
          ).value;
          finished.push(sale);
          continue;
        }
      }

      // set active DashboardSale
      active.push({
        ...sale,
        claimedAllocation: currencyjs(claimedAllocation, { precision }).multiply(participation.sale.minTokenPart).value,
        boughtAllocation: currencyjs(boughtAllocation, { precision }).multiply(participation.sale.minTokenPart).value,
      });
      continue;
    }

    // update allocation when claim now is not avaliable
    active.push({
      ...sale,
      claimedAllocation: currencyjs(sale.claimedAllocation, { precision }).multiply(participation.sale.minTokenPart)
        .value,
      boughtAllocation: currencyjs(sale.boughtAllocation, { precision }).multiply(participation.sale.minTokenPart)
        .value,
    });
  }

  return {
    finished: finished.sort((a, b) => b.nextClaimDate.getTime() - a.nextClaimDate.getTime()),
    active: active
      .sort((a, b) => a.nextClaimDate.getTime() - b.nextClaimDate.getTime())
      .sort((a, b) => b.availableClaim - a.availableClaim),
  };
};

const isSaleWithoutVesting = (vesting: VestingItem[]) => {
  return vesting.filter((vestingRecord) => vestingRecord.claimDate === 0).length !== 0;
};

const isBoughtEaqulClaimedAllocation = (participation: Participation) => {
  return participation.boughtAllocation === participation.claimedAllocation;
};

const setBoughtEaqulClaimedAllocation = (participation: Participation, sale: DashboardSale, precision: number) => {
  return {
    ...sale,
    boughtAllocation: currencyjs(participation.boughtAllocation, { precision }).multiply(
      participation.sale.minTokenPart,
    ).value,
    claimedAllocation: sale.boughtAllocation,
  };
};

const isAvaliableClaime = (sale: DashboardSale) => sale.availableClaim > 0;

const isNftProject = (project: Project) => project.projectType === 'INO';

const isAllAllocationClaimed = (sale: DashboardSale, claimedAllocation) => sale.claimedAllocation < claimedAllocation;

const getDashboardSaleFromParticipation = (participation: Participation): DashboardSale => {
  return {
    previewImage: generateS3Path(participation.sale.headImage || participation.sale.project.previewImage),
    projectName: participation.sale.project.projectName,
    tokenSymbol: participation.sale.project.tokenSymbol,
    boughtAllocation: participation.boughtAllocation,
    claimedAllocation: participation.claimedAllocation,
    nextClaimDate: new Date(participation.sale.vesting[participation.sale.vesting.length - 1].claimDate), // ?
    pricePerToken: participation.sale.pricePerToken,
    projectAddress: participation.sale.project.projectAddress,
    projectCurrency: participation.sale.project.projectCurrency as string,
    saleId: participation.saleId.toString(),
    availableClaim: 0,
    isNFT: isNftProject(participation.sale.project),
  };
};
