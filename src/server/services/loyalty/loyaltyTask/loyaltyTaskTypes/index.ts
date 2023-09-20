import { isQuizLoyaltyTask } from './quizLoyaltyTask';
import { isSuggestionLoyaltyTask } from './suggestionLoyaltyTask';
import { isJoinDiscordLoyaltyTask } from './joinDiscordLoyaltyTask';
import { isRoleDiscordLoyaltyTask } from './roleDiscordLoyaltyTask';
import { isEmailLoyaltyTask } from './emailLoyaltyTask';
import { isPartnerLoyaltyTask } from './partnerLoyaltyTask';
import { LoyaltyTask } from '../../../../../db/entity';
import { isJoinTelegramLoyaltyTask } from './joinTelegramLoyaltyTask';
import { isTokenLoyaltyTask } from './tokenLoyaltyTask';
import { isBlockchainUserLoyaltyTask } from './blockchainUserLoyaltyTask';
import { isValueHolderLoyaltyTask } from './valueHolderLoyaltyTask';
import { isNativeHolderLoyaltyTask } from './nativeHolderLoyaltyTask';
import { isDailyLoyaltyTask } from './dailyLoyaltyTask';
import { isCustomWebhookLoyaltyTask } from './isCustomWebhookLoyaltyTask';
import { isDEXLoyaltyTaskLiquidityProvider } from './isDEXLoyaltyTaskLiquidityProvider';
import { LoyaltyTaskType } from '../../../../../db/types/interfaces/loyalty';
import { taskProgressModel, walletUserModel } from '../../../../../db/models';
import { isBridgeLoyaltyTaskLiquidityProvider } from './isBridgeLoyaltyTaskLiquidityProvider';
import { isGitCoinLoyaltyTask } from './isGitCoinLoyaltyTask';
import { isNftLoyaltyTask } from './nftLoyaltyTask';
import { isInviteLoyaltyTask } from './isInviteLoyaltyTask';
import { isImageLoyaltyTask } from './isImageLoyaltyTask';
import { createTaskProgress } from '../../taskProgress/taskProgress';

export const isTaskCompleted = async (
  investorId: number,
  loyaltyTask: LoyaltyTask,
  requestBody: any | undefined,
  language,
) => {
  let result: {
    status: boolean;
    json?: any;
  };

  switch (loyaltyTask.type) {
    case LoyaltyTaskType.Suggestion: {
      result = await isSuggestionLoyaltyTask(requestBody);
      break;
    }
    case LoyaltyTaskType.Email: {
      result = await isEmailLoyaltyTask(requestBody);
      break;
    }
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
    case LoyaltyTaskType.Bridge: {
      const wallet = await walletUserModel.getByInvestorId(investorId);
      result = await isBridgeLoyaltyTaskLiquidityProvider(wallet?.address as string, loyaltyTask);
      break;
    }
    case LoyaltyTaskType.GitCoin: {
      const wallet = await walletUserModel.getByInvestorId(investorId);
      result = await isGitCoinLoyaltyTask(wallet?.address as string, loyaltyTask);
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
    // status is always TRUE for twitter related tasks, because of Twitter API limitations
    case LoyaltyTaskType.MentionTwitter:
    case LoyaltyTaskType.ReTweetTwitter:
      result = { status: true };
      break;
    case LoyaltyTaskType.FollowTwitter:
      // status = await isFollowTwitterLoyaltyTask(investorId, loyaltyTask);
      result = { status: true };
      break;
    case LoyaltyTaskType.ReTweetQuoteTwitter:
      // status = await isReTweetQuoteTwitterLoyaltyTask(investorId, loyaltyTask);
      result = { status: true };
      break;
    case LoyaltyTaskType.TweetTwitter:
      // status = await hasTweetWithText(investorId, loyaltyTask);
      result = { status: true };
      break;
    case LoyaltyTaskType.LikeTweetTwitter:
      // status = await hasTweetWithText(investorId, loyaltyTask);
      result = { status: true };
      break;
    case LoyaltyTaskType.CommentTweetTwitter:
      // status = await hasTweetWithText(investorId, loyaltyTask);
      result = { status: true };
      break;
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
  }

  if (result.status) {
    await createTaskProgress(investorId, loyaltyTask, result.json, requestBody, language);
  } else {
    await taskProgressModel.deleteByConditions({ investorId: investorId, loyaltyTaskId: loyaltyTask.id });
  }

  return result.status;
};
