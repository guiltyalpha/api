import { LoyaltyTask } from '../../../../db/entity';
import { questCompletedFulfilledTasksModel } from '../../../../db/models/questCompletedFulfilledTasksModel';
import { questCompletedTasksModel } from '../../../../db/models/questCompletedTasksModel';
import { questCompletedTwitterUnlimitedTasksModel } from '../../../../db/models/questCompletedTwitterUnlimitedTasksModel';
import { suggestionsModel } from '../../../../db/models/suggestionsModel';
import { questCompletedOnChainTasksModel } from '../../../../db/models/questCompletedOnChainTasks.model';
import { LoyaltyTaskType } from '../../../../shared/types/interfaces/loyalty';
import { taskProgressModel } from '../../../../db/models/taskProgressModel';

export const isTaskAlreadyInDone = async (progressId: number, loyaltyTask: LoyaltyTask) => {
  switch (loyaltyTask.type) {
    case LoyaltyTaskType.Fulfilled:
      return fulfilledChecker(progressId, loyaltyTask);

    case LoyaltyTaskType.Suggestion:
    case LoyaltyTaskType.Email:
      return emailAndSuggestionChecker(progressId, loyaltyTask);

    case LoyaltyTaskType.MultipleSuggestion:
      return false;

    case LoyaltyTaskType.ReTweetQuoteTwitter:
    case LoyaltyTaskType.MentionTwitter:
      return unlimitedTwitterChecker(progressId, loyaltyTask);
    case LoyaltyTaskType.Token:
    case LoyaltyTaskType.NFT:
    case LoyaltyTaskType.BlockchainUser:
    case LoyaltyTaskType.ValueHolder:
    case LoyaltyTaskType.NativeHolder:
      return onChainChecker(progressId, loyaltyTask);
    case LoyaltyTaskType.Daily:
      return dailyChecker(progressId);

    default:
      return defaultChecker(progressId, loyaltyTask);
  }
};

const fulfilledChecker = async (questProgressId: number, loyaltyTask: LoyaltyTask) => {
  const completedTask = await questCompletedFulfilledTasksModel.getByQuestProgressIdAndLoyaltyTaskId(
    questProgressId,
    loyaltyTask.id,
  );

  return !!completedTask;
};

const emailAndSuggestionChecker = async (questProgressId: number, loyaltyTask: LoyaltyTask) => {
  const completedTask = await suggestionsModel.getByQuestProgressIdAndLoyaltyTaskId(questProgressId, loyaltyTask.id);

  return !!completedTask;
};

const unlimitedTwitterChecker = async (questProgressId: number, loyaltyTask: LoyaltyTask) => {
  const completedTask = await questCompletedTwitterUnlimitedTasksModel.getByQuestProgressIdAndLoyaltyTaskId(
    questProgressId,
    loyaltyTask.id,
  );

  return !!completedTask;
};

const defaultChecker = async (questProgressId: number, loyaltyTask: LoyaltyTask) => {
  const completedTask = await questCompletedTasksModel.getByQuestProgressIdAndLoyaltyTaskId(
    questProgressId,
    loyaltyTask.id,
  );

  return !!completedTask;
};

const onChainChecker = async (questProgressId: number, loyaltyTask: LoyaltyTask) => {
  const completedTask = await questCompletedOnChainTasksModel.getByQuestProgressIdAndLoyaltyTaskId(
    questProgressId,
    loyaltyTask.id,
  );

  return !!completedTask;
};

const dailyChecker = async (questProgressId: number) => {
  const completedTask = await taskProgressModel.findById(questProgressId);

  if (completedTask?.completedAt) return true;
  return !!completedTask;
};
