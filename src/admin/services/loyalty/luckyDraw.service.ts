import { loyaltyProjectModel, taskProgressModel } from '../../../db/models';
import { QuestStatus, QuestType } from '../../../db/types/interfaces/loyalty';
import { luckyDrawProgressModel } from '../../../db/models/luckyDrawProgress.model';
import { AdminNotificationsService } from '../notifications.service';

export const addWinnersToLuckyDraw = async () => {
  const projects = await loyaltyProjectModel.getProjectsByType(QuestType.LuckyDraw);
  await Promise.all(
    projects
      .filter((project) => {
        if (project.questStatus !== QuestStatus.Active) return false;
        return new Date(project.endAt).getTime() <= new Date().getTime();
      })
      .map(async (project) => {
        const { threshold, eligibleUsersCount } = project;

        console.log('luckyDraw winners', project.id);

        if (!eligibleUsersCount) {
          throw Error('projects does not have eligibleUsersCount');
        }

        const countOfLuckyDrawProgress = await luckyDrawProgressModel.getCountOfLuckyDrawProgressByLoyaltyProjectId(
          project.id,
        );
        if (eligibleUsersCount >= countOfLuckyDrawProgress.length) {
          const maxCountOfUsersToBeAddEligible = eligibleUsersCount - countOfLuckyDrawProgress.length;

          console.log(
            'luckyDraw winners',
            project.id,
            threshold || 0,
            maxCountOfUsersToBeAddEligible,
            countOfLuckyDrawProgress.map((luckyDrawProgress) => luckyDrawProgress.investorId),
          );

          const winners = await taskProgressModel.getRandomForLuckyDraw(
            project.id,
            threshold || 0,
            maxCountOfUsersToBeAddEligible,
            countOfLuckyDrawProgress.map((luckyDrawProgress) => luckyDrawProgress.investorId),
          );

          await Promise.all(
            winners.map(async (winner) => {
              if (winner.earnedPoints >= (threshold || 0))
                return await luckyDrawProgressModel.add(winner.loyaltyProjectId, winner.investorId);
            }),
          );
          await AdminNotificationsService.createAndNotify({
            type: 'luckyDraw',
            title: `${project.title}:`,
            message: 'You are eligible for the main draw!',
            payload: {
              userIDs: winners.map((w) => w.investorId),
            },
          });
          await loyaltyProjectModel.setCompleted(project.id);
        }
      }),
  );
};
