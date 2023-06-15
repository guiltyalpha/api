import { loyaltyProjectModel, questProgressModel } from '../../../db/models';
import { QuestType } from '../../types/interfaces/loyalty';
import { luckyDrawProgressModel } from '../../../db/models/luckyDrawProgress.model';
import { shuffleArray } from '../../helpers/array.helpers';

export const addWinnersToLuckyDraw = async () => {
  const projects = await loyaltyProjectModel.getProjectsByType(QuestType.LuckyDraw);
  projects
    .filter((project) => {
      if (project.completed) return false;
      return new Date(project.endAt).getTime() >= new Date().getTime();
    })
    .map(async (project) => {
      const { luckyDrawThreshold, eligibleUsersCount } = project.body.luckyDrawRewards;

      const countOfLuckyDrawProgress = await luckyDrawProgressModel.getCountOfLuckyDrawProgressByLoyaltyProjectId(
        project.id,
      );
      if (eligibleUsersCount >= countOfLuckyDrawProgress.length) {
        const maxCountOfUsersToBeAddEligible = eligibleUsersCount - countOfLuckyDrawProgress.length;

        const questProgresses = await questProgressModel
          .getQuestProgressByInvestorIdAndMinTokenAmountWithRandom(
            project.id,
            luckyDrawThreshold,
            maxCountOfUsersToBeAddEligible,
            countOfLuckyDrawProgress.map((luckyDrawProgress) => luckyDrawProgress.investorId),
          )
          .then((res) => shuffleArray(res));

        questProgresses?.map(async (questProgress) => {
          await luckyDrawProgressModel.add(questProgress.loyaltyProjectId, questProgress.investorId);
        });
        await loyaltyProjectModel.setCompleted(project.id);
      }
    });
};
