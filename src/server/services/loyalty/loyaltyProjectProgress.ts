import { getRepository, In } from 'typeorm';

import { QuestProjectProgress, Investor, QuestTask, QuestProgress } from '../../../db/entity';
import { AdditionalLoyaltyTaskBody, CompletedLoyaltyTask, LoyaltyTaskType } from '../../types/interfaces/loyalty';
import { questProgramProgressModel } from '../../../db/models/questProgramProgressModel';
import { calculateTaskOldAdditionalPoints } from '../../helpers';

export const transferOldLoyaltyProgress = async (oldInvestor: Investor, newInvestor: Investor) => {
  // remove current investor progress
  await questProgramProgressModel.removeByInvestorId(newInvestor.id);

  const oldLoyaltyProgresses = await questProgramProgressModel.getByInvestorId(oldInvestor.id);

  oldLoyaltyProgresses.map(async (progress) => {
    progress.user = newInvestor;
    await questProgramProgressModel.update(progress);
  });
};

export const undoneActiveTasksWithAdditionalProgram = async (progress: QuestProjectProgress) => {
  let isChanged = false;
  const progressWithTasksForUndone = progress.body.completedTasks.filter(
    (clt) => clt.body?.additionalProgram && new Date(clt.body.additionalProgram.additionalProgramEndAt) > new Date(),
  );

  if (progressWithTasksForUndone.length > 0) {
    isChanged = true;
    const pointsDiff = await calculateAdditionalProgramTaskPoints(progressWithTasksForUndone);
    progress.earnedPoints -= pointsDiff;

    progress.body = {
      ...progress.body,
      completedTasks: progress.body.completedTasks.filter(
        (clt) => !progressWithTasksForUndone.find((task) => task.loyaltyTaskId === clt.loyaltyTaskId),
      ),
    };
  }

  return { updatedProgress: progress, isChanged };
};

export const getCompletedTaskFromQuestProgress = (
  loyaltyTask: QuestTask,
  questProgressByInvestor: QuestProgress | undefined,
) => {
  if (!questProgressByInvestor) return undefined;

  switch (loyaltyTask.type) {
    case LoyaltyTaskType.OpenQuiz:
      return questProgressByInvestor.body.completedTasks?.find((aQuest) => aQuest.loyaltyTaskId === loyaltyTask.id);
    case LoyaltyTaskType.Email:
    case LoyaltyTaskType.OpenAnswerTask:
      return questProgressByInvestor.body.completedTasks?.find(
        (aSuggestion) => aSuggestion.loyaltyTaskId === loyaltyTask.id,
      );

    case LoyaltyTaskType.MentionTwitter:
    case LoyaltyTaskType.QuoteReTweetTwitter:
      return questProgressByInvestor.body.completedTasks?.find((aQuest) => aQuest.loyaltyTaskId === loyaltyTask.id);

    default:
      return questProgressByInvestor.body.completedTasks?.find((aQuest) => aQuest.loyaltyTaskId === loyaltyTask.id);
  }
};

const calculateAdditionalProgramTaskPoints = async (progressForUndone: CompletedLoyaltyTask[]) => {
  let sum = 0;
  const tasksId = progressForUndone.map((taskProgress) => taskProgress.loyaltyTaskId);
  const tasks = await getRepository(QuestTask).find({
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

      const taskBody = loyaltyTask.body as unknown as AdditionalLoyaltyTaskBody;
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
