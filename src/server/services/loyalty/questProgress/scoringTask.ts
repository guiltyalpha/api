import { LoyaltyTask, QuestProgress, TaskProgress } from '../../../../db/entity';
import { questCompletedTasksModel } from '../../../../db/models/questCompletedTasksModel';
import { LoyaltyTaskType } from '../../../types/interfaces/loyalty';
import {
  firstTweetStatsCheck,
  getAdditionalProgramEnd,
  getTwitterIdForCompletedTask,
} from '../loyaltyTask/unlimitedFeature';
import { taskProgressModel, walletUserModel } from '../../../../db/models';
import { blockchainService } from '../../blockchain.service';
import {
  BlockchainUserTaskBody,
  NativeHolderTaskBody,
  TokenTaskBody,
  ValueHolderTaskBody,
} from '../../../types/interfaces/loyalty/tasks';
import { TwitterTaskProgressBody } from '../../../../db/types/interfaces/taskProgress/twitterUnlimited.types';
import { OnChainTaskProgressBody } from '../../../../db/types/interfaces/taskProgress/onChainTask.type';

export const scoringTask = async (questProgress: QuestProgress, loyaltyTask: LoyaltyTask, requestBody: any) => {
  switch (loyaltyTask.type) {
    case LoyaltyTaskType.Email:
      return await scoringEmailSuggestion(questProgress, loyaltyTask, requestBody);
    case LoyaltyTaskType.Suggestion:
      return await scoringSuggestion(questProgress, loyaltyTask, requestBody);
    case LoyaltyTaskType.MentionTwitter:
    case LoyaltyTaskType.ReTweetQuoteTwitter:
      return await scoringTwitterUnlimitedQuestTask(questProgress, loyaltyTask);
    case LoyaltyTaskType.Token:
    case LoyaltyTaskType.NFT:
      return await scoringOnChainTokenTasks(questProgress, loyaltyTask);
    case LoyaltyTaskType.BlockchainUser:
      return await scoringBlockchainTasks(questProgress, loyaltyTask);
    case LoyaltyTaskType.ValueHolder:
      return await scoringValueHolderTasks(questProgress, loyaltyTask);
    case LoyaltyTaskType.NativeHolder:
      return await scoringNativeHolderTasks(questProgress, loyaltyTask);
    default:
      return await scoringQuestTask(questProgress, loyaltyTask);
  }
};

const scoringQuestTask = async (questProgress: QuestProgress, loyaltyTask: LoyaltyTask) => {
  const questTask = await questCompletedTasksModel.create({
    loyaltyTaskId: loyaltyTask.id,
    questProgressId: questProgress.id,
    investorId: Number(questProgress.investorId),
  });
  return questTask.completedAt;
};

const scoringEmailSuggestion = async (questProgress: QuestProgress, loyaltyTask: LoyaltyTask, requestBody: any) => {
  const questTask = await questCompletedTasksModel.create({
    loyaltyTaskId: loyaltyTask.id,
    questProgressId: questProgress.id,
    investorId: Number(questProgress.investorId),
  });

  const taskProgress = new TaskProgress();
  taskProgress.loyaltyTaskId = loyaltyTask.id;
  taskProgress.investorId = questProgress.investorId;
  taskProgress.loyaltyProjectId = questProgress.loyaltyProjectId;
  taskProgress.earnedPoints = loyaltyTask.points;
  taskProgress.json = {
    email: requestBody.email,
    description: 'emailLoyaltyTask',
    status: null,
  };
  taskProgress.completedAt = new Date();

  await taskProgressModel.save([taskProgress]);

  return questTask.completedAt;
};

const scoringSuggestion = async (questProgress: QuestProgress, loyaltyTask: LoyaltyTask, requestBody: any) => {
  const questTask = await questCompletedTasksModel.create({
    loyaltyTaskId: loyaltyTask.id,
    questProgressId: questProgress.id,
    investorId: Number(questProgress.investorId),
  });

  const taskProgress = new TaskProgress();
  taskProgress.loyaltyTaskId = loyaltyTask.id;
  taskProgress.investorId = questProgress.investorId;
  taskProgress.loyaltyProjectId = questProgress.loyaltyProjectId;
  taskProgress.earnedPoints = loyaltyTask.points;
  taskProgress.json = {
    email: requestBody.email,
    description: requestBody.description,
    status: null,
  };
  taskProgress.completedAt = new Date();

  await taskProgressModel.save([taskProgress]);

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

  const questUnlimitedTask = new TaskProgress();
  questUnlimitedTask.loyaltyTaskId = loyaltyTask.id;
  questUnlimitedTask.investorId = questProgress.investorId;
  questUnlimitedTask.loyaltyProjectId = questProgress.loyaltyProjectId;
  questUnlimitedTask.json = {
    tweetId,
    unlimitedEarnedPoints,
    unlimitedLikesCount,
    unlimitedReTweetsCount,
    unlimitedEndAt,
  } as TwitterTaskProgressBody;
  questUnlimitedTask.completedAt = new Date();

  await taskProgressModel.save([questUnlimitedTask]);

  return questUnlimitedTask.completedAt;
};

const scoringOnChainTokenTasks = async (questProgress: QuestProgress, loyaltyTask: LoyaltyTask) => {
  const wallet = await walletUserModel.getByInvestorId(questProgress.investorId);

  const amount = await blockchainService.getTokenBalanceOfWallet({
    chainId: (loyaltyTask.body as TokenTaskBody).chainId,
    wallet: wallet?.address as string,
    tokenAddress: (loyaltyTask.body as TokenTaskBody).address,
  });

  const onChainTask = new TaskProgress();
  onChainTask.loyaltyTaskId = loyaltyTask.id;
  onChainTask.investorId = questProgress.investorId;
  onChainTask.loyaltyProjectId = questProgress.loyaltyProjectId;
  onChainTask.json = {
    wallet: wallet?.address as string,
    amount,
  } as OnChainTaskProgressBody;
  onChainTask.completedAt = new Date();

  await taskProgressModel.save([onChainTask]);
};

const scoringBlockchainTasks = async (questProgress: QuestProgress, loyaltyTask: LoyaltyTask) => {
  const wallet = await walletUserModel.getByInvestorId(questProgress.investorId);
  const amount = await blockchainService.getTransactionCount({
    chainId: (loyaltyTask.body as BlockchainUserTaskBody).chainId,
    wallet: wallet?.address as string,
  });

  const onChainTask = new TaskProgress();
  onChainTask.loyaltyTaskId = loyaltyTask.id;
  onChainTask.investorId = questProgress.investorId;
  onChainTask.loyaltyProjectId = questProgress.loyaltyProjectId;
  onChainTask.json = {
    wallet: wallet?.address as string,
    amount,
  } as OnChainTaskProgressBody;
  onChainTask.completedAt = new Date();

  await taskProgressModel.save([onChainTask]);
};

const scoringValueHolderTasks = async (questProgress: QuestProgress, loyaltyTask: LoyaltyTask) => {
  const wallet = await walletUserModel.getByInvestorId(questProgress.investorId);

  const amount = await blockchainService.getValuesInUsd({
    chainId: (loyaltyTask.body as ValueHolderTaskBody).chainId,
    wallet: wallet?.address as string,
  });
  const onChainTask = new TaskProgress();
  onChainTask.loyaltyTaskId = loyaltyTask.id;
  onChainTask.investorId = questProgress.investorId;
  onChainTask.loyaltyProjectId = questProgress.loyaltyProjectId;
  onChainTask.json = {
    wallet: wallet?.address as string,
    amount,
  } as OnChainTaskProgressBody;
  onChainTask.completedAt = new Date();

  await taskProgressModel.save([onChainTask]);
};

const scoringNativeHolderTasks = async (questProgress: QuestProgress, loyaltyTask: LoyaltyTask) => {
  const wallet = await walletUserModel.getByInvestorId(questProgress.investorId);
  const amount = await blockchainService.getCoinsOfWallet({
    chainId: (loyaltyTask.body as NativeHolderTaskBody).chainId,
    wallet: wallet?.address as string,
  });

  const onChainTask = new TaskProgress();
  onChainTask.loyaltyTaskId = loyaltyTask.id;
  onChainTask.investorId = questProgress.investorId;
  onChainTask.loyaltyProjectId = questProgress.loyaltyProjectId;
  onChainTask.json = {
    wallet: wallet?.address as string,
    amount,
  } as OnChainTaskProgressBody;
  onChainTask.completedAt = new Date();

  await taskProgressModel.save([onChainTask]);
};
