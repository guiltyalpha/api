import { loyaltyProjectModel, taskProgressModel } from '../../../db/models';
import { QuestType } from '../../types/interfaces/loyalty';
import { luckyDrawProgressModel } from '../../../db/models/luckyDrawProgress.model';
import { shuffleArray } from '../../helpers/array.helpers';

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

        const winners = await taskProgressModel.getLuckyDrawUsers(
          project.id,
          luckyDrawThreshold,
          maxCountOfUsersToBeAddEligible,
          countOfLuckyDrawProgress.map((luckyDrawProgress) => luckyDrawProgress.investorId),
        );

        shuffleArray(winners).map(async (winner: any) => {
          await luckyDrawProgressModel.add(winner.loyaltyProjectId, winner.investorId);
        });
        await loyaltyProjectModel.setCompleted(project.id);
      }
    });
};
