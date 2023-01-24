import { getRepository } from 'typeorm';

import { Investor, LoyaltyProject, LoyaltyProjectProgress } from '../../../db/entity';
import { LoyaltyProjectsScoreboardResponse } from '../../../shared/types/interfaces/loyalty';

export const getLoyaltyProjectsScoreboard = async (
  linkTitle: string,
  investorId: number | undefined,
): Promise<LoyaltyProjectsScoreboardResponse> => {
  const loyaltyProject = await getRepository(LoyaltyProject).findOneOrFail({
    where: { linkTitle },
    relations: ['loyaltyTasks'],
  });

  const loyaltyProjectProgress = await getRepository(LoyaltyProjectProgress).find({
    where: { loyaltyProjectId: loyaltyProject.id },
    relations: ['investor'],
    order: {
      earnedPoints: 'DESC',
      updatedDate: 'ASC',
    },
  });

  const response: LoyaltyProjectsScoreboardResponse = {
    scoreboard: [],
  };

  loyaltyProjectProgress.forEach((aProgressRecord, index) => {
    response.scoreboard.push({
      id: aProgressRecord.id,
      place: index + 1,
      wallet:
        aProgressRecord.investor.username ||
        (aProgressRecord.investor.wallet
          ? walletShortener(aProgressRecord.investor.wallet)
          : `default_${aProgressRecord.investor.id}`),
      earnedPoints: aProgressRecord.earnedPoints,
      projectTasksCount: getProjectTasksCount(loyaltyProject),
      completedProjectTasksCount: getCompletedTasksCount(aProgressRecord),
    });
  });

  if (investorId) {
    const investor = await getRepository(Investor).findOneOrFail({ where: { id: investorId } });
    const usersLoyaltyProjectProgress = await getRepository(LoyaltyProjectProgress).findOne({
      where: { loyaltyProjectId: loyaltyProject.id, investor },
    });
    response.userInfo = {
      wallet: investor.wallet || 'empty',
      earnedPoints: usersLoyaltyProjectProgress?.earnedPoints || 0,
      projectTasksCount: getProjectTasksCount(loyaltyProject),
      completedProjectTasksCount: usersLoyaltyProjectProgress ? getCompletedTasksCount(usersLoyaltyProjectProgress) : 0,
    };
  }

  return response;
};

const walletShortener = (wallet: string | undefined) =>
  wallet ? `${wallet.slice(0, 4)}...${wallet.slice(-4)}` : 'empty';

const getProjectTasksCount = (loyaltyProject: LoyaltyProject) => {
  return loyaltyProject.loyaltyTasks?.length || 0;
};

const getCompletedTasksCount = (aProgressRecord: LoyaltyProjectProgress) => {
  return aProgressRecord.completedLoyaltyTasks.length;
};
