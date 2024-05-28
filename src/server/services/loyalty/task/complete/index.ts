import { CompleteAnotherQuestTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';
import { LoyaltyTask } from '../../../../../db/entity';
import { LoyaltyTaskType } from '../../../../../db/types/interfaces/loyalty';
import { isBlockchainUserLoyaltyTask } from './blockchainUserLoyaltyTask';
import { isBridgeLoyaltyTask } from './isBridgeLoyaltyTask';
import { isBybitDepositLoyaltyTask } from './isBybitDepositLoyaltyTask';
import { isBybitKYCLoyaltyTask } from './isBybitKYCLoyaltyTask';
import { isBybitRegistrationLoyaltyTask } from './isBybitRegistrationLoyaltyTask';
import { isCompletedAllTasksInQuest } from '../../taskProgress';
import { isCustomWebhookLoyaltyTask } from './isCustomWebhookLoyaltyTask';
import { isDEXLoyaltyTaskLiquidityProvider } from './isDEXLoyaltyTaskLiquidityProvider';
import { isDailyLoyaltyTask } from './dailyLoyaltyTask';
import { isERC20TokenTransfer } from './isERC20TokenTranfer';
import { isEmailLoyaltyTask } from './emailLoyaltyTask';
import { isGetWBTLoyaltyTask } from './getWbtLoyaltyTask';
import { isGitCoinLoyaltyTask } from './isGitCoinLoyaltyTask';
import { isImageLoyaltyTask } from './isImageLoyaltyTask';
import { isInviteLoyaltyTask } from './isInviteLoyaltyTask';
import { isJoinDiscordLoyaltyTask } from './joinDiscordLoyaltyTask';
import { isJoinTelegramLoyaltyTask } from './joinTelegramLoyaltyTask';
import { isLikeTweetLoyaltyTask } from './isLikeTweetLoyaltyTask';
import { isMentionLoyaltyTask } from './isMentionLoyaltyTask';
import { isMintNftLoyaltyTask } from './isMintNftLoyaltyTask';
import { isNativeHolderLoyaltyTask } from './nativeHolderLoyaltyTask';
import { isNativeTokenTransferLoyaltyTask } from './isNativeTokenTransferLoyaltyTask';
import { isNftLoyaltyTask } from './nftLoyaltyTask';
import { isOnChainEventLoyaltyTask } from './isOnChainEventLoyaltyTask';
import { isPartnerLoyaltyTask } from './partnerLoyaltyTask';
import { isQuizLoyaltyTask } from './quizLoyaltyTask';
import { isReTweetLoyaltyTask } from './isReTweetLoyaltyTask';
import { isReTweetQuoteLoyaltyTask } from './isQuoteReTweetLoyaltyTask';
import { isRoleDiscordLoyaltyTask } from './roleDiscordLoyaltyTask';
import { isSuggestionLoyaltyTask } from './suggestionLoyaltyTask';
import { isSwapWhitebitLoyaltyTask } from './isSwapWhitebitLoyaltyTask';
import { isTokenLoyaltyTask } from './tokenLoyaltyTask';
import { isTransferNftLoyaltyTask } from './isTransferNftLoyaltyTask';
import { isValueHolderLoyaltyTask } from './valueHolderLoyaltyTask';
import { verifyExperienceLevel } from '../../../experience';
import { walletUserModel } from '../../../../../db/models';
import { isTweetTweetLoyaltyTask } from './isTweetTweetLoyaltyTask';

export const isTaskCompleted = async (
  investorId: number,
  loyaltyTask: LoyaltyTask,
  requestBody: any | undefined,
  language,
) => {
  let result: {
    status: boolean;
    json?: any;
  } = { status: false };

  switch (loyaltyTask.type) {
    case LoyaltyTaskType.Token: {
      const wallet = await walletUserModel.getByInvestorId(investorId);
      result = await isTokenLoyaltyTask(wallet?.address as string, loyaltyTask);
      break;
    }
    case LoyaltyTaskType.NFT: {
      const wallet = await walletUserModel.getByInvestorId(investorId);
      result = await isNftLoyaltyTask(wallet?.address as string, loyaltyTask);
      break;
    }
    case LoyaltyTaskType.BlockchainUser: {
      const wallet = await walletUserModel.getByInvestorId(investorId);
      result = await isBlockchainUserLoyaltyTask(wallet?.address as string, loyaltyTask);
      break;
    }
    case LoyaltyTaskType.ValueHolder: {
      const wallet = await walletUserModel.getByInvestorId(investorId);
      result = await isValueHolderLoyaltyTask(wallet?.address as string, loyaltyTask);
      break;
    }
    case LoyaltyTaskType.NativeHolder: {
      const wallet = await walletUserModel.getByInvestorId(investorId);
      result = await isNativeHolderLoyaltyTask(wallet?.address as string, loyaltyTask);
      break;
    }
    case LoyaltyTaskType.DEXLiquidityProvider: {
      const wallet = await walletUserModel.getByInvestorId(investorId);
      result = await isDEXLoyaltyTaskLiquidityProvider(wallet?.address as string, loyaltyTask);
      break;
    }
    case LoyaltyTaskType.Bridge: {
      const wallet = await walletUserModel.getByInvestorId(investorId);
      result = await isBridgeLoyaltyTask(wallet?.address as string, loyaltyTask);
      break;
    }
    case LoyaltyTaskType.GitCoin: {
      const wallet = await walletUserModel.getByInvestorId(investorId);
      result = await isGitCoinLoyaltyTask(wallet?.address as string, loyaltyTask);
      break;
    }
    case LoyaltyTaskType.OnChainEvent: {
      const wallet = await walletUserModel.getByInvestorId(investorId);
      result = await isOnChainEventLoyaltyTask(wallet?.address as string, loyaltyTask);
      break;
    }
    case LoyaltyTaskType.Suggestion: {
      result = await isSuggestionLoyaltyTask(requestBody, loyaltyTask);
      break;
    }
    case LoyaltyTaskType.Email: {
      result = await isEmailLoyaltyTask(requestBody, loyaltyTask);
      break;
    }
    case LoyaltyTaskType.Daily: {
      result = await isDailyLoyaltyTask(loyaltyTask, requestBody, investorId);
      break;
    }
    case LoyaltyTaskType.CustomWebhook: {
      result = await isCustomWebhookLoyaltyTask(requestBody, loyaltyTask, investorId);
      break;
    }
    case LoyaltyTaskType.Quiz: {
      result = await isQuizLoyaltyTask(investorId, loyaltyTask, requestBody);
      break;
    }
    case LoyaltyTaskType.ImageUpload: {
      result = await isImageLoyaltyTask(requestBody);
      break;
    }
    case LoyaltyTaskType.Invite: {
      result = await isInviteLoyaltyTask(requestBody);
      break;
    }
    // always return { status: true }, because of Twitter API limitations
    case LoyaltyTaskType.LikeTweetTwitter:
      result = await isLikeTweetLoyaltyTask(investorId, loyaltyTask);
      break;
    case LoyaltyTaskType.ReTweetQuoteTwitter:
      result = await isReTweetQuoteLoyaltyTask(investorId, loyaltyTask);
      break;
    case LoyaltyTaskType.ReTweetTwitter:
      result = await isReTweetLoyaltyTask(investorId, loyaltyTask);
      break;
    case LoyaltyTaskType.MentionTwitter:
      result = await isMentionLoyaltyTask(investorId, loyaltyTask);
      break;
    case LoyaltyTaskType.TweetTwitter:
      result = await isTweetTweetLoyaltyTask(investorId, loyaltyTask);
      break;
    case LoyaltyTaskType.CommentTweetTwitter:
    case LoyaltyTaskType.FollowTwitter:
    case LoyaltyTaskType.CheckSpaceTwitter:
      result = { status: true };
      break;
    case LoyaltyTaskType.JoinDiscord:
      result = await isJoinDiscordLoyaltyTask(investorId, loyaltyTask);
      break;
    case LoyaltyTaskType.RoleDiscord:
      result = await isRoleDiscordLoyaltyTask(investorId, loyaltyTask);
      break;
    case LoyaltyTaskType.JoinTelegram:
      result = await isJoinTelegramLoyaltyTask(investorId, loyaltyTask);
      break;
    case LoyaltyTaskType.Partner:
      result = await isPartnerLoyaltyTask(investorId, loyaltyTask);
      break;
    case LoyaltyTaskType.VisitLink:
    case LoyaltyTaskType.Medium:
    case LoyaltyTaskType.ReferralLink:
    case LoyaltyTaskType.SignUp:
    case LoyaltyTaskType.WatchVideo:
    case LoyaltyTaskType.CompletedOnboarding:
      result = { status: true };
      break;
    case LoyaltyTaskType.CompleteAnotherQuest:
      result = {
        status: await isCompletedAllTasksInQuest(
          investorId,
          (loyaltyTask.body as CompleteAnotherQuestTaskBody).questId,
        ),
      };
      break;
    case LoyaltyTaskType.HoldProfile:
      result = { status: await verifyExperienceLevel(investorId) };
      break;
    case LoyaltyTaskType.BybitRegistration:
      result = await isBybitRegistrationLoyaltyTask(requestBody, loyaltyTask);
      break;
    case LoyaltyTaskType.BybitKYC:
      result = await isBybitKYCLoyaltyTask(investorId, loyaltyTask);
      break;
    case LoyaltyTaskType.BybitDeposit:
      result = await isBybitDepositLoyaltyTask(investorId, loyaltyTask);
      break;
    case LoyaltyTaskType.MintNFT: {
      const wallet = await walletUserModel.getByInvestorId(investorId);
      result = await isMintNftLoyaltyTask(wallet?.address as string, loyaltyTask);
      break;
    }
    case LoyaltyTaskType.TransferNFT: {
      const wallet = await walletUserModel.getByInvestorId(investorId);
      result = await isTransferNftLoyaltyTask(wallet?.address as string, loyaltyTask, requestBody);
      break;
    }
    case LoyaltyTaskType.GetWBT: {
      result = await isGetWBTLoyaltyTask(investorId, loyaltyTask);
      break;
    }
    case LoyaltyTaskType.NativeTokenTransfer: {
      const wallet = await walletUserModel.getByInvestorId(investorId);
      result = await isNativeTokenTransferLoyaltyTask(wallet?.address as string, loyaltyTask, requestBody);
      break;
    }
    case LoyaltyTaskType.AddNetwork: {
      result = { status: true };
      break;
    }
    case LoyaltyTaskType.SwapWhitebit: {
      const wallet = await walletUserModel.getByInvestorId(investorId);
      result = await isSwapWhitebitLoyaltyTask(wallet?.address as string, loyaltyTask);
      break;
    }
    case LoyaltyTaskType.Erc20TokenTransfer: {
      const wallet = await walletUserModel.getByInvestorId(investorId);
      result = await isERC20TokenTransfer(wallet?.address as string, loyaltyTask);
      break;
    }
  }

  return result;
};
