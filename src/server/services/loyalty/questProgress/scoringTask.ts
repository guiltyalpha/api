import { LoyaltyTask, QuestProgress } from '../../../../db/entity';
import { questCompletedFulfilledTasksModel } from '../../../../db/models/questCompletedFulfilledTasksModel';
import { questCompletedTasksModel } from '../../../../db/models/questCompletedTasksModel';
import { questCompletedTwitterUnlimitedTasksModel } from '../../../../db/models/questCompletedTwitterUnlimitedTasksModel';
import { suggestionsModel } from '../../../../db/models/suggestionsModel';
import { LoyaltyTaskType } from '../../../types/interfaces/loyalty';
import {
  firstTweetStatsCheck,
  getAdditionalProgramEnd,
  getTwitterIdForCompletedTask,
} from '../loyaltyTask/unlimitedFeature';
import { questCompletedOnChainTasksModel } from '../../../../db/models';
import { blockchainService } from '../../blockchain.service';
import {
  BlockchainUserTaskBody,
  NativeHolderTaskBody,
  TokenTaskBody,
  ValueHolderTaskBody,
} from '../../../types/interfaces/loyalty/tasks';

export const scoringTask = async (questProgress: QuestProgress, loyaltyTask: LoyaltyTask, requestBody: any) => {
  switch (loyaltyTask.type) {
    case LoyaltyTaskType.Fulfilled:
      return scoringFulfilledQuestTask(questProgress, loyaltyTask, requestBody);
    case LoyaltyTaskType.Email:
      return await scoringEmailSuggestion(questProgress, loyaltyTask, requestBody);
    case LoyaltyTaskType.Suggestion:
      return await scoringSuggestion(questProgress, loyaltyTask, requestBody);
    case LoyaltyTaskType.MultipleSuggestion:
      return await scoringMultipleSuggestionsTasks(questProgress, loyaltyTask, requestBody);
    case LoyaltyTaskType.MentionTwitter:
    case LoyaltyTaskType.ReTweetQuoteTwitter:
      return await scoringTwitterUnlimitedQuestTask(questProgress, loyaltyTask);
    case LoyaltyTaskType.Token:
    case LoyaltyTaskType.NFT:
      return await scoringOnChainTokenTasks(questProgress, loyaltyTask, requestBody);
    case LoyaltyTaskType.BlockchainUser:
      return await scoringBlockchainTasks(questProgress, loyaltyTask, requestBody);
    case LoyaltyTaskType.ValueHolder:
      return await scoringValueHolderTasks(questProgress, loyaltyTask, requestBody);
    case LoyaltyTaskType.NativeHolder:
      return await scoringNativeHolderTasks(questProgress, loyaltyTask, requestBody);
    default:
      return await scoringQuestTask(questProgress, loyaltyTask);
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
  // const tweetId = await getTwitterIdForCompletedTask(loyaltyTask, questProgress.investorId);
  // code bellow should be removed
  const tweetId = '-1';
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

const scoringOnChainTokenTasks = async (questProgress: QuestProgress, loyaltyTask: LoyaltyTask, requestBody) => {
  const amount = await blockchainService.getTokenBalanceOfWallet({
    chainId: (loyaltyTask.body as TokenTaskBody).chainId,
    wallet: requestBody.wallet,
    tokenAddress: (loyaltyTask.body as TokenTaskBody).address,
  });
  await questCompletedOnChainTasksModel.create({
    loyaltyTaskId: loyaltyTask.id,
    questProgressId: questProgress.id,
    wallet: requestBody.wallet,
    amount,
    investorId: questProgress.investorId,
  });
};

const scoringBlockchainTasks = async (questProgress: QuestProgress, loyaltyTask: LoyaltyTask, requestBody) => {
  const amount = await blockchainService.getTransactionCount({
    chainId: (loyaltyTask.body as BlockchainUserTaskBody).chainId,
    wallet: requestBody.wallet,
  });
  await questCompletedOnChainTasksModel.create({
    loyaltyTaskId: loyaltyTask.id,
    questProgressId: questProgress.id,
    wallet: requestBody.wallet,
    amount,
    investorId: questProgress.investorId,
  });
};

const scoringValueHolderTasks = async (questProgress: QuestProgress, loyaltyTask: LoyaltyTask, requestBody) => {
  const amount = await blockchainService.getValuesInUsd({
    chainId: (loyaltyTask.body as ValueHolderTaskBody).chainId,
    wallet: requestBody.wallet,
  });
  await questCompletedOnChainTasksModel.create({
    loyaltyTaskId: loyaltyTask.id,
    questProgressId: questProgress.id,
    wallet: requestBody.wallet,
    amount,
    investorId: questProgress.investorId,
  });
};

const scoringNativeHolderTasks = async (questProgress: QuestProgress, loyaltyTask: LoyaltyTask, requestBody) => {
  const amount = await blockchainService.getCoinsOfWallet({
    chainId: (loyaltyTask.body as NativeHolderTaskBody).chainId,
    wallet: requestBody.wallet,
  });
  await questCompletedOnChainTasksModel.create({
    loyaltyTaskId: loyaltyTask.id,
    questProgressId: questProgress.id,
    wallet: requestBody.wallet,
    amount,
    investorId: questProgress.investorId,
  });
};
