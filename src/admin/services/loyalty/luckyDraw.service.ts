import { loyaltyProjectModel, questProgressModel } from '../../../db/models';
import { QuestType } from '../../types/interfaces/loyalty';
import { luckyDrawProgressModel } from '../../../db/models/luckyDrawProgress.model';

export const addWinnersToLuckyDraw = async () => {
  const projects = await loyaltyProjectModel.getProjectsByType(QuestType.LuckyDraw);
  projects.map(async (project) => {
    const { luckyDrawThreshold, eligibleUsersCount } = project.body.luckyDrawRewards;
    const questProgresses = await questProgressModel.getQuestProgressByInvestorIdAndMinTokenAmountWithRandom(
      project.id,
      luckyDrawThreshold,
      eligibleUsersCount,
    );
    questProgresses.map(async (questProgress) => {
      await luckyDrawProgressModel.add(questProgress.loyaltyProjectId, questProgress.investorId);
    });
  });
};
