import { QuestTask } from '../../../../db/entity';
import { questCompletedFulfilledTasksModel } from '../../../../db/models/questCompletedFulfilledTasksModel';
import { questCompletedTasksModel } from '../../../../db/models/questCompletedTasksModel';
import { questCompletedTwitterUnlimitedTasksModel } from '../../../../db/models/questCompletedTwitterUnlimitedTasksModel';
import { suggestionsModel } from '../../../../db/models/suggestionsModel';
import { QuestTaskType } from '../../../types/interfaces/loyalty';

export const isTaskAlreadyInDone = async (questProgressId: number, loyaltyTask: QuestTask) => {
  switch (loyaltyTask.type) {
    case QuestTaskType.OpenQuiz:
      return fulfilledChecker(questProgressId, loyaltyTask);
    case QuestTaskType.OpenAnswerTask:
    case QuestTaskType.Email:
      return emailAndSuggestionChecker(questProgressId, loyaltyTask);
    case QuestTaskType.QuoteReTweetTwitter:
    case QuestTaskType.MentionTwitter:
      return unlimitedTwitterChecker(questProgressId, loyaltyTask);

    default:
      return defaultChecker(questProgressId, loyaltyTask);
  }
};

const fulfilledChecker = async (questProgressId: number, loyaltyTask: QuestTask) => {
  const completedTask = await questCompletedFulfilledTasksModel.getByQuestProgressIdAndLoyaltyTaskId(
    questProgressId,
    loyaltyTask.id,
  );

  return !!completedTask;
};

const emailAndSuggestionChecker = async (questProgressId: number, loyaltyTask: QuestTask) => {
  const completedTask = await suggestionsModel.getByQuestProgressIdAndLoyaltyTaskId(questProgressId, loyaltyTask.id);

  return !!completedTask;
};

const unlimitedTwitterChecker = async (questProgressId: number, loyaltyTask: QuestTask) => {
  const completedTask = await questCompletedTwitterUnlimitedTasksModel.getByQuestProgressIdAndLoyaltyTaskId(
    questProgressId,
    loyaltyTask.id,
  );

  return !!completedTask;
};

const defaultChecker = async (questProgressId: number, loyaltyTask: QuestTask) => {
  const completedTask = await questCompletedTasksModel.getByQuestProgressIdAndLoyaltyTaskId(
    questProgressId,
    loyaltyTask.id,
  );

  return !!completedTask;
};
