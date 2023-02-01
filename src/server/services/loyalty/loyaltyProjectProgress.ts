import { getRepository, In } from 'typeorm';

import { LoyaltyProjectProgress, Investor, LoyaltyTask } from '../../../db/entity';
import { AdditionalLoyaltyTaskBody, CompletedLoyaltyTask } from '../../../shared/types/interfaces/loyalty';
import { loyaltyProjectProgressModel } from '../../../db/models/loyaltyProgramProgressModel';
import { calculateTaskOldAdditionalPoints } from './additionalProgram/updateProgress/helpers';

export const transferOldLoyaltyProgress = async (oldInvestor: Investor, newInvestor: Investor) => {
  const oldLoyaltyProgresses = await loyaltyProjectProgressModel.getByInvestorId(oldInvestor.id);

  oldLoyaltyProgresses.map(async (progress) => {
    progress.investor = newInvestor;
    await loyaltyProjectProgressModel.update(progress);
  });
};

export const undoneActiveTasksWithAdditionalProgram = async (progress: LoyaltyProjectProgress) => {
  let isChanged = false;
  const progressWithTasksForUndone = progress.completedLoyaltyTasks.filter(
    (clt) => clt.body?.additionalProgram && new Date(clt.body.additionalProgram.additionalProgramEndAt) > new Date(),
  );

  if (progressWithTasksForUndone.length > 0) {
    isChanged = true;
    const pointsDiff = await calculateAdditionalProgramTaskPoints(progressWithTasksForUndone);
    progress.earnedPoints -= pointsDiff;

    progress.completedLoyaltyTasks = progress.completedLoyaltyTasks.filter(
      (clt) => !progressWithTasksForUndone.find((task) => task.loyaltyTaskId === clt.loyaltyTaskId),
    );
  }

  return { updatedProgress: progress, isChanged };
};

const calculateAdditionalProgramTaskPoints = async (progressForUndone: CompletedLoyaltyTask[]) => {
  let sum = 0;
  const tasksId = progressForUndone.map((taskProgress) => taskProgress.loyaltyTaskId);
  const tasks = await getRepository(LoyaltyTask).find({
    where: {
      id: In(tasksId),
    },
  });
  progressForUndone.forEach((taskProgress) => {
    if (
      taskProgress?.body &&
      (typeof taskProgress.body.additionalProgram?.likes === 'number' ||
        typeof taskProgress.body.additionalProgram?.reTweets === 'number')
    ) {
      const loyaltyTask = tasks.find((task) => task.id === taskProgress.loyaltyTaskId);
      if (!loyaltyTask) return;

      const taskBody = loyaltyTask.body as AdditionalLoyaltyTaskBody;
      if (!taskBody.additionalProgram) return;

      const totalEarned = calculateTaskOldAdditionalPoints(
        loyaltyTask.points,
        taskBody.additionalProgram,
        taskProgress,
      );
      sum += totalEarned;
      return;
    }

    sum += taskProgress.body.additionalProgram?.earnedPoints || 0;
  });

  return sum;
};
