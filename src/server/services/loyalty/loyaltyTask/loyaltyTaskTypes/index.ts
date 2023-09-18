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
import { walletUserModel } from '../../../../../db/models';
import { isBridgeLoyaltyTaskLiquidityProvider } from './isBridgeLoyaltyTaskLiquidityProvider';
import { isGitCoinLoyaltyTask } from './isGitCoinLoyaltyTask';
import { isNftLoyaltyTask } from './nftLoyaltyTask';

export const isTaskCompleted = async (investorId: number, loyaltyTask: LoyaltyTask, requestedBody: any | undefined) => {
  let status = false;
  switch (loyaltyTask.type) {
    case LoyaltyTaskType.Quiz:
      status = await isQuizLoyaltyTask(investorId, loyaltyTask);
      break;
    case LoyaltyTaskType.VisitLink:
    case LoyaltyTaskType.Medium:
    case LoyaltyTaskType.ReferralLink:
    case LoyaltyTaskType.SignUp:
    case LoyaltyTaskType.WatchVideo:
    case LoyaltyTaskType.CompletedOnboarding:
      status = true;
      break;
    case LoyaltyTaskType.Suggestion:
      status = await isSuggestionLoyaltyTask(requestedBody);
      break;
    case LoyaltyTaskType.Email:
      status = isEmailLoyaltyTask(requestedBody);
      break;
    case LoyaltyTaskType.FollowTwitter:
      // status = await isFollowTwitterLoyaltyTask(investorId, loyaltyTask);
      status = true;
      break;
    case LoyaltyTaskType.MentionTwitter:
      // status = await isMentionTwitterLoyaltyTask(investorId, loyaltyTask);
      status = true;
      break;
    case LoyaltyTaskType.ReTweetTwitter:
      // status = await isReTweetTwitterLoyaltyTask(investorId, loyaltyTask);
      status = true;
      break;
    case LoyaltyTaskType.ReTweetQuoteTwitter:
      // status = await isReTweetQuoteTwitterLoyaltyTask(investorId, loyaltyTask);
      status = true;
      break;
    case LoyaltyTaskType.TweetTwitter:
      // status = await hasTweetWithText(investorId, loyaltyTask);
      status = true;
      break;
    case LoyaltyTaskType.LikeTweetTwitter:
      // status = await hasTweetWithText(investorId, loyaltyTask);
      status = true;
      break;
    case LoyaltyTaskType.CommentTweetTwitter:
      // status = await hasTweetWithText(investorId, loyaltyTask);
      status = true;
      break;
    case LoyaltyTaskType.CheckSpaceTwitter:
      status = true;
      break;
    case LoyaltyTaskType.JoinDiscord:
      status = await isJoinDiscordLoyaltyTask(investorId, loyaltyTask);
      break;
    case LoyaltyTaskType.RoleDiscord:
      status = await isRoleDiscordLoyaltyTask(investorId, loyaltyTask);
      break;
    case LoyaltyTaskType.JoinTelegram:
      status = await isJoinTelegramLoyaltyTask(investorId, loyaltyTask);
      break;
    case LoyaltyTaskType.Partner:
      status = await isPartnerLoyaltyTask(investorId, loyaltyTask);
      break;
    case LoyaltyTaskType.Token: {
      const wallet = await walletUserModel.getByInvestorId(investorId);
      status = await isTokenLoyaltyTask(wallet?.address as string, loyaltyTask);
      break;
    }
    case LoyaltyTaskType.NFT: {
      const wallet = await walletUserModel.getByInvestorId(investorId);
      status = await isNftLoyaltyTask(wallet?.address as string, loyaltyTask, true);
      break;
    }
    case LoyaltyTaskType.BlockchainUser: {
      const wallet = await walletUserModel.getByInvestorId(investorId);
      status = await isBlockchainUserLoyaltyTask(wallet?.address as string, loyaltyTask);
      break;
    }
    case LoyaltyTaskType.ValueHolder: {
      const wallet = await walletUserModel.getByInvestorId(investorId);
      status = await isValueHolderLoyaltyTask(wallet?.address as string, loyaltyTask);
      break;
    }
    case LoyaltyTaskType.NativeHolder: {
      const wallet = await walletUserModel.getByInvestorId(investorId);
      status = await isNativeHolderLoyaltyTask(wallet?.address as string, loyaltyTask);
      break;
    }
    case LoyaltyTaskType.Daily:
      status = isDailyLoyaltyTask(loyaltyTask, requestedBody);
      break;
    case LoyaltyTaskType.CustomWebhook:
      status = await isCustomWebhookLoyaltyTask(requestedBody, loyaltyTask, investorId);
      break;
    case LoyaltyTaskType.DEXLiquidityProvider: {
      const wallet = await walletUserModel.getByInvestorId(investorId);
      status = await isDEXLoyaltyTaskLiquidityProvider(wallet?.address as string, loyaltyTask);
      break;
    }
    case LoyaltyTaskType.ImageUpload: {
      status = true;
      break;
    }
    case LoyaltyTaskType.Invite: {
      status = true;
      break;
    }
    case LoyaltyTaskType.Bridge: {
      const wallet = await walletUserModel.getByInvestorId(investorId);
      status = !!(await isBridgeLoyaltyTaskLiquidityProvider(wallet?.address as string, loyaltyTask));
      break;
    }
    case LoyaltyTaskType.GitCoin: {
      const wallet = await walletUserModel.getByInvestorId(investorId);
      status = await isGitCoinLoyaltyTask(wallet?.address as string, loyaltyTask);
      break;
    }
  }
  return status;
};
