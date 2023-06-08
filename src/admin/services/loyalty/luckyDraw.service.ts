import { loyaltyProjectModel, questProgressModel } from '../../../db/models';
import { ProjectType } from '../../types/interfaces/loyalty';
import { luckyDrawProgressModel } from '../../../db/models/luckyDrawProgress.model';

export const addRewardsToLuckyDrawUsers = async () => {
  const projects = await loyaltyProjectModel.getProjectsByType(ProjectType.LuckyDraw);
  projects.map(async (project) => {
    const { minTokenAmount, eligibleUsersCount } = project.body.luckyDrawRewards;
    const questProgresses = await questProgressModel.getQuestProgressByInvestorIdAndMinTokenAmountWithRandom(
      project.id,
      minTokenAmount,
    );
    const filteredQuestProgresses = questProgresses.slice(0, eligibleUsersCount);
    filteredQuestProgresses.map(async (questProgress) => {
      await luckyDrawProgressModel.add(questProgress.loyaltyProjectId, questProgress.investorId);
    });
  });
};
