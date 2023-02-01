import { Investor, LoyaltyTask, QuestProgress } from '../../../db/entity';
import { questCompletedFulfilledTasksModel } from '../../../db/models/questCompletedFulfilledTasksModel';
import { questCompletedTasksModel } from '../../../db/models/questCompletedTasksModel';
import { questCompletedTwitterUnlimitedTasksModel } from '../../../db/models/questCompletedTwitterUnlimitedTasksModel';
import { questProgressModel } from '../../../db/models/questProgressModel';
import { suggestionsModel } from '../../../db/models/suggestionsModel';
import { LoyaltyTaskType } from '../../../shared/types/interfaces/loyalty';

export const saveQuestProgress = async (investor: Investor, loyaltyTask: LoyaltyTask, requestBody: any) => {
  const questProgress = await getQuestProgress(investor.id, loyaltyTask.loyaltyProjectId);
  await scoringTask(questProgress, loyaltyTask, requestBody);

  questProgress.earnedPoints += loyaltyTask.points;

  await questProgressModel.update(questProgress);
};

const getQuestProgress = async (investorId: number, loyaltyProjectId: number) => {
  let questProgress = await questProgressModel.getByInvestorIdAndProjectId(investorId, loyaltyProjectId);

  if (questProgress) return questProgress;

  questProgress = await questProgressModel.create({ investorId, loyaltyProjectId });
  return questProgress;
};

const scoringTask = (questProgress: QuestProgress, loyaltyTask: LoyaltyTask, requestBody: any) => {
  switch (loyaltyTask.type) {
    case LoyaltyTaskType.Fulfilled:
      return scoringFulfilledQuestTask(questProgress, loyaltyTask, requestBody);
    case LoyaltyTaskType.Email:
      return scoringEmailSuggestion(questProgress, loyaltyTask, requestBody);
    case LoyaltyTaskType.Suggestion:
      return scoringSuggestion(questProgress, loyaltyTask, requestBody);
    case LoyaltyTaskType.MentionTwitter:
    case LoyaltyTaskType.ReTweetTwitter:
    case LoyaltyTaskType.ReTweetQuoteTwitter:
      return scoringTwitterUnlimitedQuestTask(questProgress, loyaltyTask, requestBody);
    default:
      return scoringQuestTask(questProgress, loyaltyTask);
  }
};

const scoringQuestTask = async (questProgress: QuestProgress, loyaltyTask: LoyaltyTask) => {
  await questCompletedTasksModel.create({
    loyaltyTaskId: loyaltyTask.id,
    questProgressId: questProgress.id,
  });
};

const scoringFulfilledQuestTask = async (questProgress: QuestProgress, loyaltyTask: LoyaltyTask, requestBody: any) => {
  await questCompletedFulfilledTasksModel.create({
    loyaltyTaskId: loyaltyTask.id,
    questProgressId: questProgress.id,
    answer: requestBody.answer,
  });
};

const scoringEmailSuggestion = async (questProgress: QuestProgress, loyaltyTask: LoyaltyTask, requestBody: any) => {
  await questCompletedTasksModel.create({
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
};

const scoringSuggestion = async (questProgress: QuestProgress, loyaltyTask: LoyaltyTask, requestBody: any) => {
  await questCompletedTasksModel.create({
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
};

const scoringTwitterUnlimitedQuestTask = async (
  questProgress: QuestProgress,
  loyaltyTask: LoyaltyTask,
  requestBody: any,
) => {
  const loyaltyTaskBody = loyaltyTask.body as
  await questCompletedTwitterUnlimitedTasksModel.create({
    questProgressId: questProgress.id,
    loyaltyTaskId: loyaltyTask.id,
    tweetId: '',
    unlimitedEarnedPoints: null,
    unlimitedEndAt: null,
  });
  // if ('additionalProgram' in loyaltyTask.body && loyaltyTask.body.additionalProgram) {
  //   completedTask.body.additionalProgram = await startAdditionalProgram(
  //     loyaltyTask,
  //     loyaltyTask.body.additionalProgram,
  //     investor.id,
  //     loyaltyProjectProgress.id,
  //   );
  // }
};
