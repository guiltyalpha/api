import { getRepository, In } from 'typeorm';

import { Investor, LoyaltyProjectProgress, LoyaltyTask, QuestProgress, TaskProgress } from '../../../db/entity';
import { AdditionalLoyaltyTaskBody, CompletedLoyaltyTask } from '../../types/interfaces/loyalty';
import { loyaltyProjectProgressModel } from '../../../db/models/loyaltyProgramProgressModel';
import { calculateTaskOldAdditionalPoints } from '../../helpers';
import { LoyaltyTaskType } from '../../../shared/types/interfaces/loyalty';

export const transferOldLoyaltyProgress = async (oldInvestor: Investor, newInvestor: Investor) => {
  // remove current investor progress
  await loyaltyProjectProgressModel.removeByInvestorId(newInvestor.id);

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

export const getCompletedTaskFromQuestProgress = (
  loyaltyTask: LoyaltyTask,
  questProgressByInvestor: QuestProgress | TaskProgress | undefined,
) => {
  if (!questProgressByInvestor) return undefined;

  switch (loyaltyTask.type) {
    case LoyaltyTaskType.Fulfilled:
      return (questProgressByInvestor as QuestProgress).questCompletedFulfilledTasks?.find(
        (aQuest) => aQuest.loyaltyTaskId === loyaltyTask.id,
      );
    case LoyaltyTaskType.Email:
    case LoyaltyTaskType.Suggestion:
      return (questProgressByInvestor as QuestProgress).suggestions?.find(
        (aSuggestion) => aSuggestion.loyaltyTaskId === loyaltyTask.id,
      );

    case LoyaltyTaskType.MultipleSuggestion:
      return (questProgressByInvestor as QuestProgress).suggestions?.filter(
        (aSuggestion) => aSuggestion.loyaltyTaskId === loyaltyTask.id,
      );

    case LoyaltyTaskType.MentionTwitter:
    case LoyaltyTaskType.ReTweetQuoteTwitter:
      return (questProgressByInvestor as QuestProgress).questCompletedTwitterUnlimitedTasks?.find(
        (aQuest) => aQuest.loyaltyTaskId === loyaltyTask.id,
      );
    case LoyaltyTaskType.Token:
    case LoyaltyTaskType.NFT:
    case LoyaltyTaskType.BlockchainUser:
    case LoyaltyTaskType.ValueHolder:
    case LoyaltyTaskType.NativeHolder:
      return (questProgressByInvestor as QuestProgress).questCompletedOnChainTasks?.find(
        (aQuest) => aQuest.loyaltyTaskId === loyaltyTask.id,
      );
    case LoyaltyTaskType.Daily:
      return (questProgressByInvestor as TaskProgress).json.filter((progress) => progress.status === 'confirmed');

    default:
      return (questProgressByInvestor as QuestProgress).questCompletedTasks?.find(
        (aQuest) => aQuest.loyaltyTaskId === loyaltyTask.id,
      );
  }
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
