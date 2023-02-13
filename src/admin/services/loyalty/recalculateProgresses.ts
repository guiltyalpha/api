import { getRepository } from 'typeorm';
import {
  LoyaltyTask,
  QuestCompletedTasks,
  QuestCompletedTwitterUnlimitedTasks,
  QuestProgress,
  Suggestion,
} from '../../../db/entity';
import { logger } from '../../../shared/logger';

const log = logger(__filename);

export const recalculateProgresses = async () => {
  const loyaltyTasks = await getRepository(LoyaltyTask).find();

  const progresses = await getRepository(QuestProgress).find({
    relations: [
      'questCompletedTasks',
      'questCompletedFulfilledTasks',
      'suggestions',
      'questCompletedTwitterUnlimitedTasks',
    ],
    order: {
      loyaltyProjectId: 'ASC',
      earnedPoints: 'DESC',
      updatedDate: 'ASC',
    },
  });

  log.info(`found ${progresses.length} progresses`);

  const calculatePoints = (prevVal: number, completedTask: QuestCompletedTasks) => {
    const loyaltyTask = loyaltyTasks.find((aTask) => aTask.id === completedTask.loyaltyTaskId);
    if (!loyaltyTask) return prevVal;

    return prevVal + loyaltyTask.points;
  };
  const calculateUnlimitedPoints = (prevVal: number, completedTask: QuestCompletedTwitterUnlimitedTasks) => {
    return prevVal + (completedTask.unlimitedEarnedPoints || 0);
  };
  const calculateSuggestionPoints = (prevVal: number, completedTask: Suggestion) => {
    const loyaltyTask = loyaltyTasks.find((aTask) => aTask.id === completedTask.loyaltyTaskId);
    if (!loyaltyTask) return prevVal;

    return prevVal + loyaltyTask.points;
  };

  for (const progress of progresses) {
    log.info(`check projectId: ${progress.loyaltyProjectId}, progressId: ${progress.id}`);
    const questPoints = progress.questCompletedTasks?.reduce(calculatePoints, 0) || 0;
    const fulfilledPoints = progress.questCompletedFulfilledTasks?.reduce(calculatePoints, 0) || 0;
    const unlimitedPoints = progress.questCompletedTwitterUnlimitedTasks?.reduce(calculateUnlimitedPoints, 0) || 0;
    const suggestionPoints = progress.suggestions?.reduce(calculateSuggestionPoints, 0) || 0;

    const totalPoints = questPoints + fulfilledPoints + unlimitedPoints + suggestionPoints;

    if (totalPoints !== progress.earnedPoints) {
      log.info(`change points: old: ${progress.earnedPoints} | new: ${totalPoints}`);
      progress.earnedPoints = totalPoints;
      await getRepository(QuestProgress).save(progress);
      continue;
    }
    log.info(`correct`);
  }
};
