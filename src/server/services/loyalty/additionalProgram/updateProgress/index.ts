import { getRepository } from 'typeorm';

import { LoyaltyProjectProgress } from '../../../../../db/entity';
import { AnalyzingData } from '../../../../../shared/types/interfaces';
import { tweetAnalyzerService } from '../../../twitterAnalyzer';
import {
  groupProgressByInvestor,
  isActiveAdditionalProgram,
  isNewAdditionalProgramLogic,
  isOldAdditionalProgramLogic,
  taskMapperForChecking,
} from './helpers';
import {
  getEndedAdditionalProgramLoyaltyProgress,
  getLoyaltyProjectProgressWithAdditionalProgram,
} from './loyaltyProjectProgress';
import { updateOldLoyaltyProgress } from './oldProgressLogic';
import { isTimeForPurge, purgeAdditionalProgramStatsUsers } from './purge';

export const updateAdditionalProgramProgress = async () => {
  if (isTimeForPurge()) {
    await purgeAdditionalProgramStatsUsers();
  }

  const loyaltyProjectProgress = await getLoyaltyProjectProgressWithAdditionalProgram();
  handleProgresses(loyaltyProjectProgress);

  // handle tasks without analyze
  oldHandlerProgress(loyaltyProjectProgress);
};

export const endAdditionalProgramHandler = async () => {
  const loyaltyProjectProgress = await getEndedAdditionalProgramLoyaltyProgress();

  if (loyaltyProjectProgress.length === 0) return;

  const now = new Date();
  now.setSeconds(0);
  now.setMilliseconds(0);

  const nowPlus1Min = new Date(now.getTime() + 60_000);

  await Promise.all(
    loyaltyProjectProgress.map(async (lpp) => {
      const endedCompletedLoyaltyTasks = lpp.completedLoyaltyTasks.filter((aTask) => {
        if (!aTask.body.additionalProgram) return false;
        const date = new Date(String(aTask.body.additionalProgram?.additionalProgramEndAt).slice(0, -1));
        return date >= now && date < nowPlus1Min;
      });
      if (endedCompletedLoyaltyTasks.length > 0) {
        let totalEarnedPoints = 0;
        const tasksForPurge = endedCompletedLoyaltyTasks.map((aTask) => aTask.loyaltyTaskId);
        tasksForPurge.forEach((purgingTaskId) => {
          const aTask = lpp.completedLoyaltyTasks.find((clt) => clt.loyaltyTaskId === purgingTaskId);
          if (!aTask) return;
          if (!aTask.body.additionalProgram) return;

          const loyaltyTask = lpp.loyaltyProject.loyaltyTasks?.find(
            (loyaltyTask) => loyaltyTask.id === aTask.loyaltyTaskId,
          );
          if (!loyaltyTask) return;

          totalEarnedPoints += aTask.body.additionalProgram?.earnedPoints
            ? aTask.body.additionalProgram?.earnedPoints - loyaltyTask.points
            : 0;
          totalEarnedPoints = Number(totalEarnedPoints.toFixed(3));
          aTask.body.additionalProgram.earnedPoints = loyaltyTask.points;
          aTask.body.additionalProgram.likes = { count: 0, users: [] };
          aTask.body.additionalProgram.reTweets = { count: 0, users: [] };
        });

        lpp.earnedPoints = Number((lpp.earnedPoints - totalEarnedPoints).toFixed(3));

        await getRepository(LoyaltyProjectProgress).save(lpp);

        lpp.completedLoyaltyTasks = endedCompletedLoyaltyTasks;
        await handleProgresses([lpp], true);
      }
    }),
  );
};

const handleProgresses = (loyaltyProjectProgress: LoyaltyProjectProgress[], isPurged?: boolean) => {
  const progressGropedByInvestor = groupProgressByInvestor(loyaltyProjectProgress);

  progressGropedByInvestor.forEach((progressByInvestor) => {
    const analyzingData: AnalyzingData[] = [];
    progressByInvestor.loyaltyProjectProgress.forEach((lpp) => {
      analyzingData.push(
        ...lpp.completedLoyaltyTasks
          .filter(
            (aTask) =>
              (isPurged && isNewAdditionalProgramLogic(aTask)) ||
              (isActiveAdditionalProgram(aTask) && isNewAdditionalProgramLogic(aTask)),
          )
          .map((aTask) => taskMapperForChecking(lpp.id, aTask.loyaltyTaskId, aTask.body.additionalProgram)),
      );
    });

    if (analyzingData.length > 0) {
      tweetAnalyzerService({
        investorId: progressByInvestor.investorId,
        analyzingData,
      });
    }
  });
};

const oldHandlerProgress = (loyaltyProjectProgress: LoyaltyProjectProgress[], isPurged?: boolean) => {
  // handle tasks without analyze
  loyaltyProjectProgress.forEach(async (loyaltyProgress) => {
    const tasksWithAdditionalProgram = loyaltyProgress.completedLoyaltyTasks.filter(
      (aTask) =>
        (isPurged && isOldAdditionalProgramLogic(aTask)) ||
        (isActiveAdditionalProgram(aTask) && isOldAdditionalProgramLogic(aTask)),
    );
    if (tasksWithAdditionalProgram.length > 0) {
      const { updatedLoyaltyProgress, isChangedValues } = await updateOldLoyaltyProgress(
        loyaltyProgress,
        tasksWithAdditionalProgram,
      );
      if (isChangedValues) {
        await getRepository(LoyaltyProjectProgress).save(updatedLoyaltyProgress);
      }
    }
  });
};
