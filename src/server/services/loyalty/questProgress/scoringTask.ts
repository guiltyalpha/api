import { LoyaltyTask, TaskProgress } from '../../../../db/entity';
import { getAdditionalProgramEnd } from '../loyaltyTask/unlimitedFeature';
import { taskProgressModel, walletUserModel } from '../../../../db/models';
import { blockchainService } from '../../blockchain.service';
import {
  BlockchainUserTaskBody,
  DEXTaskBody,
  InviteTaskBody,
  NativeHolderTaskBody,
  TokenTaskBody,
  ValueHolderTaskBody,
} from '../../../../db/types/interfaces/loyalty/tasks';
import { TwitterTaskProgressBody } from '../../../../db/types/interfaces/taskProgress/twitterUnlimited.types';
import { OnChainTaskProgressBody } from '../../../../db/types/interfaces/taskProgress/onChainTask.type';
import { ImageMimeType } from '../../../../db/types/interfaces/ImageDto';
import { saveImage } from '../../image';
import { customAlphabet } from 'nanoid';
import { addInvitePointsForInviter } from '../taskProgress/taskProgress';
import { LoyaltyTaskType } from '../../../../db/types/interfaces/loyalty';
import { isBridgeLoyaltyTaskLiquidityProvider } from '../loyaltyTask/loyaltyTaskTypes/isBridgeLoyaltyTaskLiquidityProvider';
import { BadRequestError, BadRequestErrorKeys } from '../../../errors';
import {
  getNFTCount,
  getNativeTokenBalance,
  getTokenBalanceOfWallet,
  getTransactionCount,
  getUsdBalance,
} from '../../blockchainScanerApis';
import { constants } from '../../../config/constants';
import { Networks } from '../../../../db/types/interfaces/blockchain.types';
import { OktChainService } from '../../blockchainScanerApis/okt-scan';
import { GitCoinTaskProgressBody } from '../../../../db/types/interfaces/taskProgress/gitCoinTaskProgressBody';
import { ZetaChainService } from '../../blockchainScanerApis/zetachain-scan';
const OktChain = new OktChainService();
const ZetaChainTestnet = new ZetaChainService();

export const scoringTask = async (
  investorId: number,
  loyaltyTask: LoyaltyTask,
  requestBody: any,
): Promise<TaskProgress> => {
  await addInvitePointsForInviter(investorId, loyaltyTask, requestBody);

  switch (loyaltyTask.type) {
    case LoyaltyTaskType.Email:
      return scoringEmail(investorId, loyaltyTask, requestBody);
    case LoyaltyTaskType.Suggestion:
      return scoringSuggestion(investorId, loyaltyTask, requestBody);
    case LoyaltyTaskType.MentionTwitter:
    case LoyaltyTaskType.ReTweetQuoteTwitter:
      return scoringTwitterUnlimitedQuestTask(investorId, loyaltyTask);
    case LoyaltyTaskType.Token:
    case LoyaltyTaskType.NFT:
      return scoringOnChainTokenTasks(investorId, loyaltyTask);
    case LoyaltyTaskType.BlockchainUser:
      return scoringBlockchainTasks(investorId, loyaltyTask);
    case LoyaltyTaskType.ValueHolder:
      return scoringValueHolderTasks(investorId, loyaltyTask);
    case LoyaltyTaskType.NativeHolder:
      return scoringNativeHolderTasks(investorId, loyaltyTask);
    case LoyaltyTaskType.DEXLiquidityProvider:
      return scoringDexLiquidityProviderTasks(investorId, loyaltyTask);
    case LoyaltyTaskType.Daily:
      return scoringDailyTasks(investorId, loyaltyTask, requestBody);
    case LoyaltyTaskType.CustomWebhook:
      return scoringCustomWebhookTasks(investorId, loyaltyTask, requestBody);
    case LoyaltyTaskType.Quiz:
      return scoringQuizTask(investorId, loyaltyTask, requestBody);
    case LoyaltyTaskType.ImageUpload:
      return scoringImageUploadTask(investorId, loyaltyTask, requestBody);
    case LoyaltyTaskType.Invite:
      return scoringInviteTask(investorId, loyaltyTask);
    case LoyaltyTaskType.Bridge:
      return scoringBridgeLiquidityProviderTasks(investorId, loyaltyTask);
    case LoyaltyTaskType.GitCoin:
      return scoringGitCoinTasks(investorId, loyaltyTask);
    default:
      return scoringQuestTask(investorId, loyaltyTask);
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

  return questTask;
};

const scoringEmail = async (investorId: number, loyaltyTask: LoyaltyTask, requestBody: any) => {
  const questTask = new TaskProgress();
  questTask.loyaltyTaskId = loyaltyTask.id;
  questTask.investorId = investorId;
  questTask.loyaltyProjectId = loyaltyTask.loyaltyProjectId;
  questTask.earnedPoints = loyaltyTask.points;
  questTask.json = {
    email: requestBody.email,
    status: null,
  };
  questTask.completedAt = new Date();

  await taskProgressModel.save([questTask]);

  return questTask;
};

const scoringSuggestion = async (investorId: number, loyaltyTask: LoyaltyTask, requestBody: any) => {
  const questTask = new TaskProgress();
  questTask.loyaltyTaskId = loyaltyTask.id;
  questTask.investorId = investorId;
  questTask.loyaltyProjectId = loyaltyTask.loyaltyProjectId;
  questTask.earnedPoints = loyaltyTask.points;
  questTask.json = {
    description: requestBody.description,
    status: null,
  };
  questTask.completedAt = new Date();

  await taskProgressModel.save([questTask]);

  return questTask;
};

const scoringTwitterUnlimitedQuestTask = async (investorId: number, loyaltyTask: LoyaltyTask) => {
  const tweetId = '-1'; // await getTwitterIdForCompletedTask(loyaltyTask, investorId);
  let unlimitedEarnedPoints: null | number = null;
  let unlimitedEndAt: null | Date = null;
  let unlimitedLikesCount: null | number = null;
  let unlimitedReTweetsCount: null | number = null;

  if ('additionalProgram' in loyaltyTask.body && loyaltyTask.body.additionalProgram) {
    unlimitedEarnedPoints = 0;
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
  questUnlimitedTask.earnedPoints = (unlimitedEarnedPoints || 0) + (loyaltyTask.points || 0);
  questUnlimitedTask.json = {
    tweetId,
    unlimitedEarnedPoints,
    unlimitedLikesCount,
    unlimitedReTweetsCount,
    unlimitedEndAt,
  } as TwitterTaskProgressBody;
  questUnlimitedTask.completedAt = new Date();

  await taskProgressModel.save([questUnlimitedTask]);

  return questUnlimitedTask;
};

const scoringOnChainTokenTasks = async (investorId: number, loyaltyTask: LoyaltyTask) => {
  const wallet = await walletUserModel.getByInvestorId(investorId);
  let amount: number | undefined = 0;
  if (Object.keys(constants.blockchain).includes((loyaltyTask.body as TokenTaskBody).chainId)) {
    amount =
      loyaltyTask.type === LoyaltyTaskType.NFT
        ? await getNFTCount(
            (loyaltyTask.body as TokenTaskBody).address,
            wallet!.address,
            (loyaltyTask.body as TokenTaskBody).chainId,
            (loyaltyTask.body as TokenTaskBody).decimals,
          )
        : await getTokenBalanceOfWallet(
            (loyaltyTask.body as TokenTaskBody).address,
            wallet!.address,
            (loyaltyTask.body as TokenTaskBody).chainId,
            (loyaltyTask.body as TokenTaskBody).decimals,
          );
  } else if ((loyaltyTask.body as BlockchainUserTaskBody).chainId == Networks.OKT) {
    amount =
      loyaltyTask.type === LoyaltyTaskType.NFT
        ? await OktChain.getNFTCount((loyaltyTask.body as TokenTaskBody).address, wallet!.address)
        : await OktChain.getTokenBalanceOfWallet((loyaltyTask.body as TokenTaskBody).address, wallet!.address);
  } else if ((loyaltyTask.body as BlockchainUserTaskBody).chainId == Networks.ZetaTestnet) {
    amount =
      loyaltyTask.type === LoyaltyTaskType.NFT
        ? await ZetaChainTestnet.getNFTCount((loyaltyTask.body as TokenTaskBody).address, wallet!.address)
        : await ZetaChainTestnet.getTokenBalanceOfWallet((loyaltyTask.body as TokenTaskBody).address, wallet!.address);
  } else {
    amount = await blockchainService.getTokenBalanceOfWallet({
      chainId: (loyaltyTask.body as TokenTaskBody).chainId,
      wallet: wallet?.address as string,
      tokenAddress: (loyaltyTask.body as TokenTaskBody).address,
      isNft: loyaltyTask.type === LoyaltyTaskType.NFT,
    });
  }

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
  return onChainTask;
};

const scoringBlockchainTasks = async (investorId: number, loyaltyTask: LoyaltyTask) => {
  const wallet = await walletUserModel.getByInvestorId(investorId);
  let amount: number | undefined = 0;
  if (Object.keys(constants.blockchain).includes((loyaltyTask.body as BlockchainUserTaskBody).chainId)) {
    amount = await getTransactionCount(wallet?.address as string, (loyaltyTask.body as BlockchainUserTaskBody).chainId);
  } else if ((loyaltyTask.body as BlockchainUserTaskBody).chainId == Networks.OKT) {
    amount = await OktChain.getTransactionCount(wallet?.address as string);
  } else if ((loyaltyTask.body as BlockchainUserTaskBody).chainId == Networks.ZetaTestnet) {
    amount = await ZetaChainTestnet.getTransactionCount(wallet?.address as string);
  } else {
    amount = await blockchainService.getTransactionCount({
      chainId: (loyaltyTask.body as BlockchainUserTaskBody).chainId,
      wallet: wallet?.address as string,
    });
  }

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
  return onChainTask;
};

const scoringValueHolderTasks = async (investorId: number, loyaltyTask: LoyaltyTask) => {
  const wallet = await walletUserModel.getByInvestorId(investorId);
  let amount = 0;

  if (Object.keys(constants.blockchain).includes((loyaltyTask.body as ValueHolderTaskBody).chainId)) {
    amount = await getUsdBalance(wallet?.address, (loyaltyTask.body as ValueHolderTaskBody).chainId);
  } else if ((loyaltyTask.body as ValueHolderTaskBody).chainId == Networks.OKT) {
    amount = await OktChain.getUsdBalance(wallet?.address);
  } else if ((loyaltyTask.body as ValueHolderTaskBody).chainId == Networks.ZetaTestnet) {
    amount = await ZetaChainTestnet.getUsdBalance(wallet?.address);
  } else {
    amount = await blockchainService.getValuesInUsd({
      chainId: (loyaltyTask.body as ValueHolderTaskBody).chainId,
      wallet: wallet?.address as string,
    });
  }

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
  return onChainTask;
};

const scoringNativeHolderTasks = async (investorId: number, loyaltyTask: LoyaltyTask) => {
  const wallet = await walletUserModel.getByInvestorId(investorId);
  let amount: number | undefined = 0;
  if (Object.keys(constants.blockchain).includes((loyaltyTask.body as NativeHolderTaskBody).chainId)) {
    amount = await getNativeTokenBalance(wallet?.address, (loyaltyTask.body as NativeHolderTaskBody).chainId);
  } else if ((loyaltyTask.body as BlockchainUserTaskBody).chainId == Networks.OKT) {
    amount = await OktChain.getNativeTokenBalance(wallet?.address as string);
  } else if ((loyaltyTask.body as BlockchainUserTaskBody).chainId == Networks.ZetaTestnet) {
    amount = await ZetaChainTestnet.getNativeTokenBalance(wallet?.address as string);
  } else {
    amount = await blockchainService.getCoinsOfWallet({
      chainId: (loyaltyTask.body as NativeHolderTaskBody).chainId,
      wallet: wallet?.address as string,
    });
  }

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
  return onChainTask;
};

const scoringDexLiquidityProviderTasks = async (investorId: number, loyaltyTask: LoyaltyTask) => {
  const wallet = await walletUserModel.getByInvestorId(investorId);
  const transaction = await blockchainService.getTransactionOfWalletByContractAddressAndFilter({
    wallet: wallet?.address as string,
    chainId: (loyaltyTask.body as DEXTaskBody).chainId,
    contractAddress: (loyaltyTask.body as DEXTaskBody).contractAddress,
  });
  const amount = (transaction.logs || []).length;

  const onChainTask = new TaskProgress();
  onChainTask.loyaltyTaskId = loyaltyTask.id;
  onChainTask.investorId = investorId;
  onChainTask.loyaltyProjectId = loyaltyTask.loyaltyProjectId;
  onChainTask.earnedPoints = loyaltyTask.points;
  onChainTask.json = {
    wallet: wallet?.address as string,
    amount,
    transaction: transaction.transactionHash,
  } as OnChainTaskProgressBody;
  onChainTask.completedAt = new Date();

  await taskProgressModel.save([onChainTask]);
  return onChainTask;
};

const scoringDailyTasks = async (investorId: number, loyaltyTask: LoyaltyTask, requestBody: any) => {
  await taskProgressModel.updateOrCreateDailyTaskProgress(investorId, loyaltyTask, requestBody);

  return (await taskProgressModel.getByInvestorAndTaskId(investorId, loyaltyTask.id)) as TaskProgress;
};

const scoringCustomWebhookTasks = async (investorId: number, loyaltyTask: LoyaltyTask, requestBody: any) => {
  return taskProgressModel.findOrCreateTaskProgressForCustomWebhook(investorId, loyaltyTask, requestBody);
};

const scoringQuizTask = async (investorId: number, loyaltyTask: LoyaltyTask, requestBody: any) => {
  const { taskProgress } = await taskProgressModel.updateOrCreateQuizTaskProgress(investorId, loyaltyTask, requestBody);

  return taskProgress;
};

const scoringImageUploadTask = async (investorId: number, loyaltyTask: LoyaltyTask, requestBody: any) => {
  const compressedSize = requestBody.buffer.toString().length;
  const fileName = `imageUploadTask_${requestBody.originalname}_${new Date().getTime()}`;
  const imageUrl = await saveImage({
    name: fileName,
    data: compressedSize.buffer,
    size: compressedSize,
    mimeType: ImageMimeType.PNG,
  });

  if (!imageUrl) throw new BadRequestError(BadRequestErrorKeys.NotValidDataProvided, 'Image upload failed');

  const taskProgress = await taskProgressModel.createImageUploadTaskProgress(investorId, loyaltyTask, imageUrl);

  return taskProgress;
};

const scoringInviteTask = async (investorId: number, loyaltyTask: LoyaltyTask) => {
  const code = customAlphabet('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', 7)();
  const body = loyaltyTask.body as InviteTaskBody;
  const taskProgress = await taskProgressModel.findOrCreateInviteTaskProgress(investorId, loyaltyTask, {
    inviteCode: code,
    invitedInvestorIds: [],
    scorePercentage: body.scorePercentage,
  });
  return taskProgress;
};

const scoringBridgeLiquidityProviderTasks = async (investorId: number, loyaltyTask: LoyaltyTask) => {
  const wallet = await walletUserModel.getByInvestorId(investorId);
  const transaction = await isBridgeLoyaltyTaskLiquidityProvider(wallet!.address, loyaltyTask);

  const onChainTask = new TaskProgress();
  onChainTask.loyaltyTaskId = loyaltyTask.id;
  onChainTask.investorId = investorId;
  onChainTask.loyaltyProjectId = loyaltyTask.loyaltyProjectId;
  onChainTask.earnedPoints = loyaltyTask.points;
  onChainTask.json = {
    wallet: wallet?.address as string,
    amount: transaction ? 1 : 0,
    transaction: transaction?.hash,
  } as OnChainTaskProgressBody;
  onChainTask.completedAt = new Date();

  await taskProgressModel.save([onChainTask]);
  return onChainTask;
};

export const scoringGitCoinTasks = async (investorId: number, loyaltyTask: LoyaltyTask) => {
  const wallet = await walletUserModel.getByInvestorId(investorId);

  const gitCoinTask = new TaskProgress();
  gitCoinTask.loyaltyTaskId = loyaltyTask.id;
  gitCoinTask.investorId = investorId;
  gitCoinTask.loyaltyProjectId = loyaltyTask.loyaltyProjectId;
  gitCoinTask.earnedPoints = loyaltyTask.points;
  gitCoinTask.json = {
    wallet: wallet?.address as string,
  } as GitCoinTaskProgressBody;
  gitCoinTask.completedAt = new Date();

  await taskProgressModel.save([gitCoinTask]);
  return gitCoinTask;
};
