import { getRepository } from 'typeorm';

import { LoyaltyProjectProgress } from '../../../../db/entity';
import { isActiveAdditionalProgram, isNewAdditionalProgramLogic } from './helpers';
import { getLoyaltyProjectProgressWithAdditionalProgram } from './loyaltyProjectProgress';

export const isTimeForPurge = () => {
  const NOW = new Date();
  const hoursNow = NOW.getHours();
  const minNow = NOW.getMinutes();
  return [12, 0].includes(hoursNow) && minNow === 0;
};

export const purgeAdditionalProgramStatsUsers = async (loyaltyProjectProgress?: LoyaltyProjectProgress[]) => {
  if (!loyaltyProjectProgress || loyaltyProjectProgress.length === 0)
    loyaltyProjectProgress = await getLoyaltyProjectProgressWithAdditionalProgram();

  await Promise.all(
    loyaltyProjectProgress.map(async (lpp) => {
      let totalEarnedPoints = 0;
      lpp.completedLoyaltyTasks
        .filter((aTask) => isActiveAdditionalProgram(aTask) && isNewAdditionalProgramLogic(aTask))
        .forEach((task) => {
          if (!task.body.additionalProgram) return;

          const loyaltyTask = lpp.loyaltyProject.loyaltyTasks?.find(
            (loyaltyTask) => loyaltyTask.id === task.loyaltyTaskId,
          );

          if (!loyaltyTask) return;

          totalEarnedPoints += task.body.additionalProgram?.earnedPoints
            ? task.body.additionalProgram?.earnedPoints - loyaltyTask.points
            : 0;
          totalEarnedPoints = Number(totalEarnedPoints.toFixed(3));
          task.body.additionalProgram.earnedPoints = loyaltyTask.points;
          task.body.additionalProgram.likes = { count: 0, users: [] };
          task.body.additionalProgram.reTweets = { count: 0, users: [] };
        });

      lpp.earnedPoints = Number((lpp.earnedPoints - totalEarnedPoints).toFixed(3));

      await getRepository(LoyaltyProjectProgress).save(lpp);
    }),
  );
};
