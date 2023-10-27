import { In, getManager } from 'typeorm';
import { loyaltyRewardModel } from '../../db/models/loyaltyRewardModel';
import { loyaltyTaskModel } from '../../db/models/loyaltyTaskModel';
import { luckyDrawProgressModel } from '../../db/models/luckyDrawProgress.model';
import { loyaltyProjectModel, taskProgressModel } from '../../db/models';
import { loyaltyProject } from '../routes/loyalty/loyaltyProjects';
import { LoyaltyProject } from '../../db/entity';
import { quest } from '../routes/admin/quest';
import { QuestType } from '../../db/types/interfaces/loyalty';
import { GET_QUESTS_BY_INVESTOR } from '../../db/queries/getAllQuestsByInvestor';

export const getRewardsByInvestor = async (investorId: number): Promise<any> => {
  const guaranteedProjects = await taskProgressModel.getGuaranteedWinsByInvestorId(investorId);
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
  const manager = getManager();
  const loyaltyProjectWins = await manager.query(GET_QUESTS_BY_INVESTOR, [investorId]);

  const result: Array<object> = [];
  for (let i = 0; i < loyaltyProjectWins.length; i++) {
    const currElem = loyaltyProjectWins[i];
    currElem.isWinner =
      currElem.isWinner || // lucky draw check
      currElem.threshold <= currElem.earnedPoints || // guaranteed check
      (currElem.startPlace <= currElem.place && currElem.endPlace >= currElem.place); // scoreboard check

    result.push(currElem);
  }

  return {
    result,
  };
};
