import { loyaltyProjectModel, questProgressModel } from '../../../db/models';
import { ProjectType } from '../../types/interfaces/loyalty';
import { luckyDrawProgressModel } from '../../../db/models/luckyDrawProgress.model';

export const addWinnersToLuckyDraw = async () => {
  const projects = await loyaltyProjectModel.getProjectsByType(ProjectType.LuckyDraw);
  projects.map(async (project) => {
    const { minTokenAmount, eligibleUsersCount } = project.body.luckyDrawRewards;
    const questProgresses = await questProgressModel.getQuestProgressByInvestorIdAndMinTokenAmountWithRandom(
      project.id,
      minTokenAmount,
      eligibleUsersCount,
    );
    questProgresses.map(async (questProgress) => {
      await luckyDrawProgressModel.add(questProgress.loyaltyProjectId, questProgress.investorId);
    });
  });
};
