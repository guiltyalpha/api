import { LoyaltyTask, QuestProgress } from '../../../../db/entity';
import { questCompletedFulfilledTasksModel } from '../../../../db/models/questCompletedFulfilledTasksModel';
import { questCompletedTasksModel } from '../../../../db/models/questCompletedTasksModel';
import { questCompletedTwitterUnlimitedTasksModel } from '../../../../db/models/questCompletedTwitterUnlimitedTasksModel';
import { suggestionsModel } from '../../../../db/models/suggestionsModel';
import { LoyaltyTaskType } from '../../../../shared/types/interfaces/loyalty';
import {
  firstTweetStatsCheck,
  getAdditionalProgramEnd,
  getTwitterIdForCompletedTask,
} from '../loyaltyTask/unlimitedFeature';

export const scoringTask = (questProgress: QuestProgress, loyaltyTask: LoyaltyTask, requestBody: any) => {
  switch (loyaltyTask.type) {
    case LoyaltyTaskType.Fulfilled:
      return scoringFulfilledQuestTask(questProgress, loyaltyTask, requestBody);
    case LoyaltyTaskType.Email:
      return scoringEmailSuggestion(questProgress, loyaltyTask, requestBody);
    case LoyaltyTaskType.Suggestion:
      return scoringSuggestion(questProgress, loyaltyTask, requestBody);
    case LoyaltyTaskType.MultipleSuggestion:
      return scoringMultipleSuggestionsTasks(questProgress, loyaltyTask, requestBody);
    case LoyaltyTaskType.MentionTwitter:
    case LoyaltyTaskType.ReTweetQuoteTwitter:
      return scoringTwitterUnlimitedQuestTask(questProgress, loyaltyTask);
    default:
      return scoringQuestTask(questProgress, loyaltyTask);
  }
};

const scoringQuestTask = async (questProgress: QuestProgress, loyaltyTask: LoyaltyTask) => {
  const questTask = await questCompletedTasksModel.create({
    loyaltyTaskId: loyaltyTask.id,
    questProgressId: questProgress.id,
  });
  return questTask.completedAt;
};

const scoringFulfilledQuestTask = async (questProgress: QuestProgress, loyaltyTask: LoyaltyTask, requestBody: any) => {
  const questTask = await questCompletedFulfilledTasksModel.create({
    loyaltyTaskId: loyaltyTask.id,
    questProgressId: questProgress.id,
    answer: requestBody.answer,
  });
  return questTask.completedAt;
};

const scoringEmailSuggestion = async (questProgress: QuestProgress, loyaltyTask: LoyaltyTask, requestBody: any) => {
  const questTask = await questCompletedTasksModel.create({
    loyaltyTaskId: loyaltyTask.id,
    questProgressId: questProgress.id,
  });

  await suggestionsModel.create({
    questProgressId: questProgress.id,
    loyaltyTaskId: loyaltyTask.id,
    investorId: questProgress.investorId,
    email: requestBody.email,
    description: 'emailLoyaltyTask',
  });
  return questTask.completedAt;
};

const scoringSuggestion = async (questProgress: QuestProgress, loyaltyTask: LoyaltyTask, requestBody: any) => {
  const questTask = await questCompletedTasksModel.create({
    loyaltyTaskId: loyaltyTask.id,
    questProgressId: questProgress.id,
  });

  await suggestionsModel.create({
    questProgressId: questProgress.id,
    loyaltyTaskId: loyaltyTask.id,
    investorId: questProgress.investorId,
    email: requestBody.email,
    description: requestBody.description,
  });
  return questTask.completedAt;
};

const scoringTwitterUnlimitedQuestTask = async (questProgress: QuestProgress, loyaltyTask: LoyaltyTask) => {
  const tweetId = await getTwitterIdForCompletedTask(loyaltyTask, questProgress.investorId);

  let unlimitedEarnedPoints: null | number = null;
  let unlimitedEndAt: null | Date = null;
  let unlimitedLikesCount: null | number = null;
  let unlimitedReTweetsCount: null | number = null;

  if ('additionalProgram' in loyaltyTask.body && loyaltyTask.body.additionalProgram) {
    unlimitedEarnedPoints = loyaltyTask.points;
    unlimitedEndAt = getAdditionalProgramEnd(loyaltyTask, loyaltyTask.body.additionalProgram);
    unlimitedLikesCount = 0;
    unlimitedReTweetsCount = 0;

    await firstTweetStatsCheck(
      tweetId,
      loyaltyTask,
      loyaltyTask.body.additionalProgram,
      questProgress.investorId,
      questProgress.id,
    );
  }

  const questUnlimTask = await questCompletedTwitterUnlimitedTasksModel.create({
    questProgressId: questProgress.id,
    loyaltyTaskId: loyaltyTask.id,
    tweetId,
    investorId: questProgress.investorId,
    unlimitedEarnedPoints,
    unlimitedLikesCount,
    unlimitedReTweetsCount,
    unlimitedEndAt,
  });
  return questUnlimTask.completedAt;
};

const scoringMultipleSuggestionsTasks = async (questProgress: QuestProgress, loyaltyTask: LoyaltyTask, requestBody) => {
  await suggestionsModel.create({
    questProgressId: questProgress.id,
    loyaltyTaskId: loyaltyTask.id,
    investorId: questProgress.investorId,
    email: requestBody.email,
    description: requestBody.description,
  });
};
