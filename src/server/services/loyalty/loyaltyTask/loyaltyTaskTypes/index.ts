import { isFulfilledLoyaltyTask } from './fulfilledLoyaltyTask';
import { isFollowTwitterLoyaltyTask } from './followTwitterLoyaltyTask';
import { isMentionTwitterLoyaltyTask } from './mentionTwitterLoyaltyTask';
import { isReTweetTwitterLoyaltyTask, isReTweetQuoteTwitterLoyaltyTask } from './reTweetTwitterLoyaltyTask';
import { isTweetTwitterLoyaltyTask } from './tweetTwitterLoyaltyTask';
import { isSuggestionLoyaltyTask } from './suggestionLoyaltyTask';
import { isMultipleSuggestionLoyaltyTask } from './multipleSuggestionLoyaltyTask';
import { isJoinDiscordLoyaltyTask } from './joinDiscordLoyaltyTask';
import { isRoleDiscordLoyaltyTask } from './roleDiscordLoyaltyTask';
import { isEmailLoyaltyTask } from './emailLoyaltyTask';
import { LoyaltyTaskType } from '../../../../../shared/interfaces/loyalty';
import { LoyaltyTask } from '../../../../../db/entity';
import { isJoinTelegramLoyaltyTask } from './joinTelegramLoyaltyTask';
import { isPartnerLoyaltyTask } from './partnerLoyaltyTask';

export const isTaskCompleted = async (wallet: string, loyaltyTask: LoyaltyTask, requestedBody: any | undefined) => {
  let status = false;
  switch (loyaltyTask.type) {
    case LoyaltyTaskType.Fulfilled:
      status = await isFulfilledLoyaltyTask(loyaltyTask, requestedBody);
      break;
    case LoyaltyTaskType.VisitLink:
    case LoyaltyTaskType.Medium:
    case LoyaltyTaskType.ReferralLink:
      status = true;
      break;
    case LoyaltyTaskType.Suggestion:
      status = await isSuggestionLoyaltyTask(requestedBody);
      break;
    case LoyaltyTaskType.MultipleSuggestion:
      status = await isMultipleSuggestionLoyaltyTask(wallet, loyaltyTask, requestedBody);
      break;
    case LoyaltyTaskType.Email:
      status = isEmailLoyaltyTask(requestedBody);
      break;
    case LoyaltyTaskType.FollowTwitter:
      status = await isFollowTwitterLoyaltyTask(wallet, loyaltyTask);
      break;
    case LoyaltyTaskType.MentionTwitter:
      status = await isMentionTwitterLoyaltyTask(wallet, loyaltyTask);
      break;
    case LoyaltyTaskType.ReTweetTwitter:
      status = await isReTweetTwitterLoyaltyTask(wallet, loyaltyTask);
      break;
    case LoyaltyTaskType.ReTweetQuoteTwitter:
      status = await isReTweetQuoteTwitterLoyaltyTask(wallet, loyaltyTask);
      break;
    case LoyaltyTaskType.TweetTwitter:
      status = await isTweetTwitterLoyaltyTask(wallet, loyaltyTask);
      break;
    case LoyaltyTaskType.CheckSpaceTwitter:
      status = true;
      break;
    case LoyaltyTaskType.JoinDiscord:
      status = await isJoinDiscordLoyaltyTask(wallet, loyaltyTask);
      break;
    case LoyaltyTaskType.RoleDiscord:
      status = await isRoleDiscordLoyaltyTask(wallet, loyaltyTask);
      break;
    case LoyaltyTaskType.JoinTelegram:
      status = await isJoinTelegramLoyaltyTask(wallet, loyaltyTask);
      break;
    case LoyaltyTaskType.Partner:
      status = await isPartnerLoyaltyTask(wallet, loyaltyTask);
      break;
  }
  return status;
};
