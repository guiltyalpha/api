import { LoyaltyTask } from '../../../../db/entity';
import { questCompletedTasksModel } from '../../../../db/models/questCompletedTasksModel';
import { questCompletedTwitterUnlimitedTasksModel } from '../../../../db/models/questCompletedTwitterUnlimitedTasksModel';
import { suggestionsModel } from '../../../../db/models/suggestionsModel';
import { questCompletedOnChainTasksModel } from '../../../../db/models';
import { LoyaltyTaskType } from '../../../../shared/types/interfaces/loyalty';
import { taskProgressModel } from '../../../../db/models';
import { DailyStatus, DailyTaskProgressBody } from '../../../types/interfaces/loyalty/tasks';
import { OpenQuizProgressBody } from '../../../types/interfaces/loyalty/taskProgress/taskProgress.types';

export const isTaskAlreadyInDone = async (progressId: number, loyaltyTask: LoyaltyTask, requestBody?: any) => {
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
      return onDailyTaskChecker(progressId, requestBody);
    case LoyaltyTaskType.CustomWebhook:
      return onCustomWebhookChecker(progressId, loyaltyTask);
    default:
      return defaultChecker(progressId, loyaltyTask);
  }
};

const fulfilledChecker = async (taskProgressId: number, requestBody: any) => {
  const taskProgress = await taskProgressModel.findById(taskProgressId);

  if (!taskProgress) return false;

  return (taskProgress.json as OpenQuizProgressBody[]).find((answer) => answer.id === requestBody.id);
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

const onDailyTaskChecker = async (taskProgressId: number, requestBody: any) => {
  const taskProgress = await taskProgressModel.findById(taskProgressId);

  if (!taskProgress) return false;

  return (taskProgress.json as DailyTaskProgressBody[]).find(
    (subTask) => subTask.status === DailyStatus.Confirmed && subTask.id === requestBody.id,
  );
};

const onCustomWebhookChecker = async (investor: number, loyaltyTask) => {
  const taskProgress = await taskProgressModel.getByInvestorAndTaskId(investor, loyaltyTask.id);
  return !!taskProgress;
};
