import { isFulfilledLoyaltyTask } from './fulfilledLoyaltyTask';
import { isFollowTwitterLoyaltyTask } from './followTwitterLoyaltyTask';
import { isMentionTwitterLoyaltyTask } from './mentionTwitterLoyaltyTask';
import { isReTweetQuoteTwitterLoyaltyTask, isReTweetTwitterLoyaltyTask } from './reTweetTwitterLoyaltyTask';
import { isSuggestionLoyaltyTask } from './suggestionLoyaltyTask';
import { isMultipleSuggestionLoyaltyTask } from './multipleSuggestionLoyaltyTask';
import { isJoinDiscordLoyaltyTask } from './joinDiscordLoyaltyTask';
import { isRoleDiscordLoyaltyTask } from './roleDiscordLoyaltyTask';
import { isEmailLoyaltyTask } from './emailLoyaltyTask';
import { isPartnerLoyaltyTask } from './partnerLoyaltyTask';
import { LoyaltyTask } from '../../../../../db/entity';
import { isJoinTelegramLoyaltyTask } from './joinTelegramLoyaltyTask';
import { LoyaltyTaskType } from '../../../../../shared/types/interfaces/loyalty';
import { isTokenLoyaltyTask } from './tokenLoyaltyTask';
import { isBlockchainUserLoyaltyTask } from './blockchainUserLoyaltyTask';
import { isValueHolderLoyaltyTask } from './valueHolderLoyaltyTask';
import { isNativeHolderLoyaltyTask } from './nativeHolderLoyaltyTask';
import { isDailyLoyaltyTask } from './dailyLoyaltyTask';
import { isCustomWebhookLoyaltyTask } from './isCustomWebhookLoyaltyTask';
import { isDEXLoyaltyTaskLiquidityProvider } from './isDEXLoyaltyTaskLiquidityProvider';

export const isTaskCompleted = async (investorId: number, loyaltyTask: LoyaltyTask, requestedBody: any | undefined) => {
  let status = false;
  switch (loyaltyTask.type) {
    case LoyaltyTaskType.Fulfilled:
      status = await isFulfilledLoyaltyTask(loyaltyTask, requestedBody);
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
    case LoyaltyTaskType.MultipleSuggestion:
      status = await isMultipleSuggestionLoyaltyTask(investorId, loyaltyTask, requestedBody);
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
      // code bellow should be removed
      status = true;
      break;
    case LoyaltyTaskType.ReTweetTwitter:
      // status = await isReTweetTwitterLoyaltyTask(investorId, loyaltyTask);
      status = true;
      break;
    case LoyaltyTaskType.ReTweetQuoteTwitter:
      // status = await isReTweetQuoteTwitterLoyaltyTask(investorId, loyaltyTask);
      // code bellow should be removed
      status = true;
      break;
    case LoyaltyTaskType.TweetTwitter:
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
    case LoyaltyTaskType.Token:
      status = await isTokenLoyaltyTask(requestedBody.wallet, loyaltyTask);
      break;
    case LoyaltyTaskType.NFT:
      status = await isTokenLoyaltyTask(requestedBody.wallet, loyaltyTask, true);
      break;
    case LoyaltyTaskType.BlockchainUser:
      status = await isBlockchainUserLoyaltyTask(requestedBody.wallet, loyaltyTask);
      break;
    case LoyaltyTaskType.ValueHolder:
      status = await isValueHolderLoyaltyTask(requestedBody.wallet, loyaltyTask);
      break;
    case LoyaltyTaskType.NativeHolder:
      status = await isNativeHolderLoyaltyTask(requestedBody.wallet, loyaltyTask);
      break;
    case LoyaltyTaskType.Daily:
      status = isDailyLoyaltyTask(loyaltyTask, requestedBody);
      break;
    case LoyaltyTaskType.CustomWebhook:
      status = await isCustomWebhookLoyaltyTask(requestedBody, loyaltyTask);
      break;
    case LoyaltyTaskType.DEXLiquidityProvider:
      status = await isDEXLoyaltyTaskLiquidityProvider(requestedBody.wallet, loyaltyTask);
      break;
  }
  return status;
};
