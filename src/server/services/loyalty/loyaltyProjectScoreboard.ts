import { getRepository } from 'typeorm';

import { Investor, LoyaltyProject, LoyaltyProjectProgress } from '../../../db/entity';
import { loyaltyProjectModel } from '../../../db/models/loyaltyProjectModel';
import { questProgressModel } from '../../../db/models/questProgressModel';
import { LoyaltyProjectsScoreboardResponse } from '../../../shared/types/interfaces/loyalty';
import { calculateCountOfCompletedTasks } from './loyaltyProject';

export const getLoyaltyProjectsScoreboard = async (
  linkTitle: string,
  investorId: number | undefined,
): Promise<LoyaltyProjectsScoreboardResponse> => {
  const loyaltyProject = await loyaltyProjectModel.getByTitleWithLoyaltyTasks(linkTitle);

  const questProgresses = await questProgressModel.getByProjectIdWithInvestorAndOrder(loyaltyProject.id);

  const response: LoyaltyProjectsScoreboardResponse = {
    scoreboard: [],
  };

  questProgresses.forEach((aProgressRecord, index) => {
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
      completedProjectTasksCount: calculateCountOfCompletedTasks(aProgressRecord),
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
