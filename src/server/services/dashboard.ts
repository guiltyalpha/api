import { getRepository } from 'typeorm';
import * as correlator from 'correlation-id';
import currencyjs from 'currency.js';

import { Investor } from '../../db/entity/Investor';
import { Candidate } from '../../db/entity/Candidate';
import { Participation } from '../../db/entity/Participation';
import { Project } from '../../db/entity/Project';
import { getChain } from '../../shared/chainId';
import { callProjectContract, ContractMethod } from '../../shared/contract';
import { UpdateClaimedAllocationDto } from '../types/dto/UpdateClaimedAllocationDto';

import {
  DashboardSale,
  DashboardProject,
  CandidatProjectStatus,
  DashboardProjectStatuses,
} from '../../shared/interfaces';
import { generateS3Path } from './generateS3Path';

import { logger } from '../../shared/logger';
import { getPrecision } from '../../shared/getPrecision';
import { stringMap } from 'aws-sdk/clients/backup';

const log = logger(__filename);

const getDashboardProjects = async (
  participations: Participation[],
  investorId: number,
): Promise<DashboardProject[]> => {
  const list: DashboardProject[] = [];

  const candidates = await getRepository(Candidate).find({
    where: { investorId: investorId },
    relations: ['project'],
    order: { createdAt: 'ASC' },
  });
  for (const candidate of candidates) {
    const project: DashboardProject = {
      projectId: candidate.project.id,
      projectName: candidate.project.projectName,
      projectNetwork: candidate.project.network,
      projectStartAt: candidate.project.projectStartAt,
      projectEndAt: candidate.project.projectEndAt,
      status: getCandidatProjectStatus(candidate, participations),
      linkTitle: candidate.project.linkTitle,
    };
    list.push(project);
  }

  return list;
};

const getParticipationInfo = async (participation: Participation, wallet: string) => {
  const node = await getChain(participation.sale.project.network);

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

  return participantInfo;
};

const getCandidatProjectStatus = (
  candidate: Candidate,
  participations: Participation[],
): CandidatProjectStatus | null => {
  const now = new Date();

  if (!candidate.project.projectEndAt || !candidate.project.projectStartAt) return null;

  if (!candidate.project.subscribeEndAt || !candidate.project.subscribeStartAt) return null;

  if (candidate.project.subscribeEndAt > now && candidate.project.subscribeStartAt < now)
    return CandidatProjectStatus.Applied;

  if (candidate.project.subscribeEndAt < now && candidate.project.projectEndAt > now)
    return candidate.isWhitelisted ? CandidatProjectStatus.Whitelisted : CandidatProjectStatus['Not Whitelisted'];

  if (candidate.project.projectEndAt < now) {
    participations = participations.filter((x) => x.sale.projectId === candidate.projectId);
    return participations.length > 0 ? CandidatProjectStatus.Participated : CandidatProjectStatus['Not Funded'];
  }

  return null;
};

const getDashboardSales = async (
  participations: Participation[],
  wallet: string,
): Promise<{ active: DashboardSale[]; finished: DashboardSale[] }> => {
  const finished: DashboardSale[] = [];
  const active: DashboardSale[] = [];

  for (const participation of participations) {
    if (participation.sale.vesting.length === 0) continue;

    const sale: DashboardSale = {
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
      isNFT: participation.sale.project.projectType === 'INO',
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

      for (let i = 0; i < participation.sale.vesting.length; i += 1) {
        if (new Date() >= new Date(participation.sale.vesting[i].claimDate)) {
          claimablePercentage += participation.sale.vesting[i].percentage;
        } else {
          sale.nextClaimDate = new Date(participation.sale.vesting[i].claimDate);
          break;
        }
      }

      sale.availableClaim = (sale.boughtAllocation * claimablePercentage) / 100 - sale.claimedAllocation;
      if (participation.sale.project.projectType === 'INO') {
        sale.availableClaim = Math.floor(sale.availableClaim);
      }

      if (sale.availableClaim > 0) {
        const participantInfo = await getParticipationInfo(participation, wallet);

        const boughtAllocation = participantInfo[0];

        const claimedAllocation = participantInfo[1];

        sale.availableClaim = (boughtAllocation * claimablePercentage) / 100 - claimedAllocation;
        if (participation.sale.project.projectType !== 'INO') {
          sale.availableClaim = currencyjs(sale.availableClaim, {
            precision,
          }).multiply(participation.sale.minTokenPart).value;
        } else {
          sale.availableClaim = Math.floor(sale.availableClaim);
        }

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
    finished: finished.sort((a, b) => b.nextClaimDate.getTime() - a.nextClaimDate.getTime()),
    active: active
      .sort((a, b) => a.nextClaimDate.getTime() - b.nextClaimDate.getTime())
      .sort((a, b) => b.availableClaim - a.availableClaim),
  };
};

const getParticipations = async (investorId: number, network: string): Promise<Participation[]> => {
  const participations = await getRepository(Participation).find({
    where: { investorId },
    relations: ['sale', 'sale.project'],
    order: { createdAt: 'ASC' },
  });

  return participations.filter((x) => x.sale.project.network === network);
};

export const getDashboardProjectsList = async (
  wallet: string,
  network: Project['network'],
): Promise<{ list: DashboardProject[] }> => {
  const $log = log.child({ traceId: correlator.getId(), method: 'getDashboardProjectsList' });
  $log.trace(
    {
      props: {
        wallet,
        network,
      },
    },
    'getDashboardProjectsList',
  );
  const investor = await getRepository(Investor).findOne({ where: { wallet: wallet } });

  if (!investor) return { list: [] };

  const participations = await getParticipations(investor.id, network);

  const list: DashboardProject[] = await getDashboardProjects(participations, investor.id);

  return { list };
};

export const getDashboard = async (
  wallet: string,
  network: Project['network'],
): Promise<{ active: DashboardSale[]; finished: DashboardSale[]; list: DashboardProject[] }> => {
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

  if (!investor) return { active: [], finished: [], list: [] };

  const participations = await getParticipations(investor.id, network);

  const sales = await getDashboardSales(participations, wallet);

  const list: DashboardProject[] = await getDashboardProjects(participations, investor.id);

  return {
    list: list,
    finished: sales.finished,
    active: sales.active,
  };
};

export const getDashboardProjectsStatuses = async (
  wallet: string,
  network: Project['network'],
): Promise<{ statusesList: DashboardProjectStatuses[] }> => {
  const $log = log.child({ traceId: correlator.getId(), method: 'getDashboard' });
  $log.trace(
    {
      props: {
        wallet,
        network,
      },
    },
    'getDashboardProjectsStatuses',
  );

  const investor = await getRepository(Investor).findOne({ where: { wallet: wallet } });

  if (!investor) return { statusesList: [] };

  const participations = await getParticipations(investor.id, network);

  const candidates = await getRepository(Candidate).find({
    where: { investorId: investor.id },
    relations: ['project'],
    order: { createdAt: 'ASC' },
  });

  const statusesList: DashboardProjectStatuses[] = [];

  for (const candidate of candidates) {
    const project: DashboardProjectStatuses = {
      projectId: candidate.project.id,
      status: getCandidatProjectStatus(candidate, participations),
    };
    statusesList.push(project);
  }

  return {
    statusesList,
  };
};

export const updateClaimedAllocation = async (UpdateClaimedAllocationDto: UpdateClaimedAllocationDto) => {
  const $log = log.child({ traceId: correlator.getId(), method: 'updateClaimedAllocation' });
  $log.trace(
    {
      props: {
        wallet: UpdateClaimedAllocationDto.wallet,
        saleId: UpdateClaimedAllocationDto.saleId,
      },
    },
    'updateClaimedAllocation',
  );
  const investor = await getRepository(Investor).findOne({ where: { wallet: UpdateClaimedAllocationDto.wallet } });

  if (!investor) return;

  const participation = await getRepository(Participation).findOneOrFail({
    where: { investorId: investor.id, saleId: UpdateClaimedAllocationDto.saleId },
    relations: ['sale', 'sale.project'],
  });
  if (participation.sale.vesting.length <= 0) return;
  let claimablePercentage = 0;

  for (let i = 0; i < participation.sale.vesting.length; i += 1) {
    if (new Date() >= new Date(participation.sale.vesting[i].claimDate)) {
      claimablePercentage += participation.sale.vesting[i].percentage;
    }
  }

  if (claimablePercentage === 0) return;

  let availableClaim = (participation.boughtAllocation * claimablePercentage) / 100 - participation.claimedAllocation;
  if (participation.sale.project.projectType === 'INO') {
    availableClaim = Math.floor(availableClaim);
  }

  // if (availableClaim === 0) return;

  const updatingTime = new Date(participation.updatedAt);
  updatingTime.setMinutes(updatingTime.getSeconds() + 10); // timestamp
  if (new Date(updatingTime) < new Date()) {
    const participantInfo = await getParticipationInfo(participation, UpdateClaimedAllocationDto.wallet);
    const claimedAllocation = parseInt(participantInfo[1]);
    if (claimedAllocation !== participation.claimedAllocation) {
      await getRepository(Participation).update(participation.id, { claimedAllocation });
    }
  }

  return;
};
