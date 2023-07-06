import { LoyaltyTask, TaskProgress } from '../../../../db/entity';
import { LoyaltyTaskType } from '../../../types/interfaces/loyalty';
import { getAdditionalProgramEnd } from '../loyaltyTask/unlimitedFeature';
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

export const scoringTask = async (investorId: number, loyaltyTask: LoyaltyTask, requestBody: any) => {
  switch (loyaltyTask.type) {
    case LoyaltyTaskType.Email:
      return await scoringEmailSuggestion(investorId, loyaltyTask, requestBody);
    case LoyaltyTaskType.Suggestion:
      return await scoringSuggestion(investorId, loyaltyTask, requestBody);
    case LoyaltyTaskType.MentionTwitter:
    case LoyaltyTaskType.ReTweetQuoteTwitter:
      return await scoringTwitterUnlimitedQuestTask(investorId, loyaltyTask);
    case LoyaltyTaskType.Token:
    case LoyaltyTaskType.NFT:
      return await scoringOnChainTokenTasks(investorId, loyaltyTask);
    case LoyaltyTaskType.BlockchainUser:
      return await scoringBlockchainTasks(investorId, loyaltyTask);
    case LoyaltyTaskType.ValueHolder:
      return await scoringValueHolderTasks(investorId, loyaltyTask);
    case LoyaltyTaskType.NativeHolder:
      return await scoringNativeHolderTasks(investorId, loyaltyTask);
    default:
      return await scoringQuestTask(investorId, loyaltyTask);
  }
};

const scoringQuestTask = async (investorId: number, loyaltyTask: LoyaltyTask) => {
  const questTask = new TaskProgress();
  questTask.loyaltyTaskId = loyaltyTask.id;
  questTask.investorId = investorId;
  questTask.loyaltyProjectId = loyaltyTask.loyaltyProjectId;
  questTask.earnedPoints = loyaltyTask.points;

  questTask.completedAt = new Date();

  await taskProgressModel.save([questTask]);

  return questTask.completedAt;
};

const scoringEmailSuggestion = async (investorId: number, loyaltyTask: LoyaltyTask, requestBody: any) => {
  const questTask = new TaskProgress();
  questTask.loyaltyTaskId = loyaltyTask.id;
  questTask.investorId = investorId;
  questTask.loyaltyProjectId = loyaltyTask.loyaltyProjectId;
  questTask.earnedPoints = loyaltyTask.points;
  questTask.json = {
    email: requestBody.email,
    description: 'emailLoyaltyTask',
    status: null,
  };
  questTask.completedAt = new Date();

  await taskProgressModel.save([questTask]);

  return questTask.completedAt;
};

const scoringSuggestion = async (investorId: number, loyaltyTask: LoyaltyTask, requestBody: any) => {
  const questTask = new TaskProgress();
  questTask.loyaltyTaskId = loyaltyTask.id;
  questTask.investorId = investorId;
  questTask.loyaltyProjectId = loyaltyTask.loyaltyProjectId;
  questTask.earnedPoints = loyaltyTask.points;
  questTask.json = {
    email: requestBody.email,
    description: requestBody.description,
    status: null,
  };
  questTask.completedAt = new Date();

  await taskProgressModel.save([questTask]);

  return questTask.completedAt;
};

const scoringTwitterUnlimitedQuestTask = async (investorId: number, loyaltyTask: LoyaltyTask) => {
  const tweetId = '-1'; // await getTwitterIdForCompletedTask(loyaltyTask, investorId);
  let unlimitedEarnedPoints: null | number = null;
  let unlimitedEndAt: null | Date = null;
  let unlimitedLikesCount: null | number = null;
  let unlimitedReTweetsCount: null | number = null;

  if ('additionalProgram' in loyaltyTask.body && loyaltyTask.body.additionalProgram) {
    unlimitedEarnedPoints = loyaltyTask.points;
    unlimitedEndAt = getAdditionalProgramEnd(loyaltyTask, loyaltyTask.body.additionalProgram);
    unlimitedLikesCount = 0;
    unlimitedReTweetsCount = 0;

    // await firstTweetStatsCheck(
    //   tweetId,
    //   loyaltyTask,
    //   loyaltyTask.body.additionalProgram,
    //   investorId,
    // );
  }

  const questUnlimitedTask = new TaskProgress();
  questUnlimitedTask.loyaltyTaskId = loyaltyTask.id;
  questUnlimitedTask.investorId = investorId;
  questUnlimitedTask.loyaltyProjectId = loyaltyTask.loyaltyProjectId;
  questUnlimitedTask.earnedPoints = unlimitedEarnedPoints || loyaltyTask.points || 0;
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

const scoringOnChainTokenTasks = async (investorId: number, loyaltyTask: LoyaltyTask) => {
  const wallet = await walletUserModel.getByInvestorId(investorId);

  const amount = await blockchainService.getTokenBalanceOfWallet({
    chainId: (loyaltyTask.body as TokenTaskBody).chainId,
    wallet: wallet?.address as string,
    tokenAddress: (loyaltyTask.body as TokenTaskBody).address,
    isNft: loyaltyTask.type === LoyaltyTaskType.NFT,
  });

  const onChainTask = new TaskProgress();
  onChainTask.loyaltyTaskId = loyaltyTask.id;
  onChainTask.investorId = investorId;
  onChainTask.loyaltyProjectId = loyaltyTask.loyaltyProjectId;
  onChainTask.earnedPoints = loyaltyTask.points;
  onChainTask.json = {
    wallet: wallet?.address as string,
    amount,
  } as OnChainTaskProgressBody;
  onChainTask.completedAt = new Date();

  await taskProgressModel.save([onChainTask]);
};

const scoringBlockchainTasks = async (investorId: number, loyaltyTask: LoyaltyTask) => {
  const wallet = await walletUserModel.getByInvestorId(investorId);
  const amount = await blockchainService.getTransactionCount({
    chainId: (loyaltyTask.body as BlockchainUserTaskBody).chainId,
    wallet: wallet?.address as string,
  });

  const onChainTask = new TaskProgress();
  onChainTask.loyaltyTaskId = loyaltyTask.id;
  onChainTask.investorId = investorId;
  onChainTask.loyaltyProjectId = loyaltyTask.loyaltyProjectId;
  onChainTask.earnedPoints = loyaltyTask.points;
  onChainTask.json = {
    wallet: wallet?.address as string,
    amount,
  } as OnChainTaskProgressBody;
  onChainTask.completedAt = new Date();

  await taskProgressModel.save([onChainTask]);
};

const scoringValueHolderTasks = async (investorId: number, loyaltyTask: LoyaltyTask) => {
  const wallet = await walletUserModel.getByInvestorId(investorId);

  const amount = await blockchainService.getValuesInUsd({
    chainId: (loyaltyTask.body as ValueHolderTaskBody).chainId,
    wallet: wallet?.address as string,
  });
  const onChainTask = new TaskProgress();
  onChainTask.loyaltyTaskId = loyaltyTask.id;
  onChainTask.investorId = investorId;
  onChainTask.loyaltyProjectId = loyaltyTask.loyaltyProjectId;
  onChainTask.earnedPoints = loyaltyTask.points;
  onChainTask.json = {
    wallet: wallet?.address as string,
    amount,
  } as OnChainTaskProgressBody;
  onChainTask.completedAt = new Date();

  await taskProgressModel.save([onChainTask]);
};

const scoringNativeHolderTasks = async (investorId: number, loyaltyTask: LoyaltyTask) => {
  const wallet = await walletUserModel.getByInvestorId(investorId);
  const amount = await blockchainService.getCoinsOfWallet({
    chainId: (loyaltyTask.body as NativeHolderTaskBody).chainId,
    wallet: wallet?.address as string,
  });

  const onChainTask = new TaskProgress();
  onChainTask.loyaltyTaskId = loyaltyTask.id;
  onChainTask.investorId = investorId;
  onChainTask.loyaltyProjectId = loyaltyTask.loyaltyProjectId;
  onChainTask.earnedPoints = loyaltyTask.points;
  onChainTask.json = {
    wallet: wallet?.address as string,
    amount,
  } as OnChainTaskProgressBody;
  onChainTask.completedAt = new Date();

  await taskProgressModel.save([onChainTask]);
};
