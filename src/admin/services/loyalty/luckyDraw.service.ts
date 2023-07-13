import { loyaltyProjectModel, taskProgressModel } from '../../../db/models';
import { QuestType } from '../../types/interfaces/loyalty';
import { luckyDrawProgressModel } from '../../../db/models/luckyDrawProgress.model';

export const addWinnersToLuckyDraw = async () => {
  const projects = await loyaltyProjectModel.getProjectsByType(QuestType.LuckyDraw);
  projects
    .filter((project) => {
      if (project.completed) return false;
      return new Date(project.endAt).getTime() <= new Date().getTime();
    })
    .map(async (project) => {
      const { luckyDrawThreshold, eligibleUsersCount } = project.body.luckyDrawRewards;

      const countOfLuckyDrawProgress = await luckyDrawProgressModel.getCountOfLuckyDrawProgressByLoyaltyProjectId(
        project.id,
      );
      if (eligibleUsersCount >= countOfLuckyDrawProgress.length) {
        const maxCountOfUsersToBeAddEligible = eligibleUsersCount - countOfLuckyDrawProgress.length;

        const winners = await taskProgressModel.getRandomForLuckyDraw(
          project.id,
          luckyDrawThreshold,
          maxCountOfUsersToBeAddEligible,
          countOfLuckyDrawProgress.map((luckyDrawProgress) => luckyDrawProgress.investorId),
        );

        winners.map(async (winner) => {
          await luckyDrawProgressModel.add(winner.loyaltyProjectId, winner.investorId);
        });
        await loyaltyProjectModel.setCompleted(project.id);
      }
    });
};
