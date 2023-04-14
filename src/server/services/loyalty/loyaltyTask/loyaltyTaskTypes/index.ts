import { isFulfilledLoyaltyTask } from './fulfilledLoyaltyTask';
import { isFollowTwitterLoyaltyTask } from './followTwitterLoyaltyTask';
import { isMentionTwitterLoyaltyTask } from './mentionTwitterLoyaltyTask';
import { isReTweetTwitterLoyaltyTask, isReTweetQuoteTwitterLoyaltyTask } from './reTweetTwitterLoyaltyTask';
import { isSuggestionLoyaltyTask } from './suggestionLoyaltyTask';
import { isJoinDiscordLoyaltyTask } from './joinDiscordLoyaltyTask';
import { isRoleDiscordLoyaltyTask } from './roleDiscordLoyaltyTask';
import { isEmailLoyaltyTask } from './emailLoyaltyTask';
import { QuestTask } from '../../../../../db/entity';
import { LoyaltyTaskType } from '../../../../types/interfaces/loyalty';
import { isJoinTelegramLoyaltyTask } from './joinTelegramLoyaltyTask';

export const isTaskCompleted = async (investorId: number, loyaltyTask: QuestTask, requestedBody: any | undefined) => {
  let status = false;
  switch (loyaltyTask.type) {
    case LoyaltyTaskType.OpenQuiz:
      status = await isFulfilledLoyaltyTask(loyaltyTask, requestedBody);
      break;
    case LoyaltyTaskType.VisitLink:
    case LoyaltyTaskType.ReferralLink:
    case LoyaltyTaskType.SignUp:
    case LoyaltyTaskType.WatchVideo:
    case LoyaltyTaskType.CompletedOnboarding:
      status = true;
      break;
    case LoyaltyTaskType.OpenAnswerTask:
      status = await isSuggestionLoyaltyTask(requestedBody);
      break;
    case LoyaltyTaskType.Email:
      status = isEmailLoyaltyTask(requestedBody);
      break;
    case LoyaltyTaskType.FollowTwitter:
      status = await isFollowTwitterLoyaltyTask(investorId, loyaltyTask);
      break;
    case LoyaltyTaskType.MentionTwitter:
      status = await isMentionTwitterLoyaltyTask(investorId, loyaltyTask);
      break;
    case LoyaltyTaskType.ReTweetTwitter:
      status = await isReTweetTwitterLoyaltyTask(investorId, loyaltyTask);
      break;
    case LoyaltyTaskType.QuoteReTweetTwitter:
      status = await isReTweetQuoteTwitterLoyaltyTask(investorId, loyaltyTask);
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
  }
  return status;
};
