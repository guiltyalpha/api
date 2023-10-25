import { In } from 'typeorm';
import { loyaltyRewardModel } from '../../db/models/loyaltyRewardModel';
import { loyaltyTaskModel } from '../../db/models/loyaltyTaskModel';
import { luckyDrawProgressModel } from '../../db/models/luckyDrawProgress.model';
import { loyaltyProjectModel, taskProgressModel } from '../../db/models';
import { loyaltyProject } from '../routes/loyalty/loyaltyProjects';

export const getRewardsByInvestor = async (investorId: number): Promise<any> => {
  const guaranteedProjects = await loyaltyTaskModel.getGuaranteedWinsByInvestorId(investorId);
  const luckyDrawProjects = await luckyDrawProgressModel.getByParams({
    investorId,
  });

  const projectIds = [
    ...luckyDrawProjects.map((elem) => elem.loyaltyProjectId),
    ...guaranteedProjects.map((elem) => elem.loyaltyProjectId),
  ];

  const loyaltyRewards = await loyaltyRewardModel.getByConditionsWithRelations(
    {
      loyaltyProjectId: In(projectIds),
    },
    ['loyaltyProject'],
  );

  return loyaltyRewards;
};

export const getQuestsByInvestor = async (investorId: number): Promise<any> => {
  const taskProgresses = await taskProgressModel.getByConditionsWithRelations(
    {
      investorId,
    },
    [],
  );

  const loyaltyProjectIds: number[] = taskProgresses.map((elem) => elem.loyaltyProjectId);
  const loyaltyProjects = loyaltyProjectModel.getByParams({
    id: In(loyaltyProjectIds),
  });

  return loyaltyProjects;
};
