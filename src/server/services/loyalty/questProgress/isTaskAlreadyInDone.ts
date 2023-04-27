import { LoyaltyTask } from '../../../../db/entity';
import { questCompletedFulfilledTasksModel } from '../../../../db/models/questCompletedFulfilledTasksModel';
import { questCompletedTasksModel } from '../../../../db/models/questCompletedTasksModel';
import { questCompletedTwitterUnlimitedTasksModel } from '../../../../db/models/questCompletedTwitterUnlimitedTasksModel';
import { suggestionsModel } from '../../../../db/models/suggestionsModel';
import { LoyaltyTaskType } from '../../../../shared/types/interfaces/loyalty';
import { questCompletedOnChainTasksModel } from '../../../../db/models/questCompletedOnChainTasks.model';

export const isTaskAlreadyInDone = async (questProgressId: number, loyaltyTask: LoyaltyTask) => {
  switch (loyaltyTask.type) {
    case LoyaltyTaskType.Fulfilled:
      return fulfilledChecker(questProgressId, loyaltyTask);

    case LoyaltyTaskType.Suggestion:
    case LoyaltyTaskType.Email:
      return emailAndSuggestionChecker(questProgressId, loyaltyTask);

    case LoyaltyTaskType.MultipleSuggestion:
      return false;

    case LoyaltyTaskType.ReTweetQuoteTwitter:
    case LoyaltyTaskType.MentionTwitter:
      return unlimitedTwitterChecker(questProgressId, loyaltyTask);
    case LoyaltyTaskType.Token:
    case LoyaltyTaskType.NFT:
      return onChainChecker(questProgressId, loyaltyTask);

    default:
      return defaultChecker(questProgressId, loyaltyTask);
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
