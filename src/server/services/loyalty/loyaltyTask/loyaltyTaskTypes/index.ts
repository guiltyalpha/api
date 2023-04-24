import { isFulfilledLoyaltyTask } from './fulfilledLoyaltyTask';
import { isFollowTwitterLoyaltyTask } from './followTwitterLoyaltyTask';
import { isMentionTwitterLoyaltyTask } from './mentionTwitterLoyaltyTask';
import { isReTweetTwitterLoyaltyTask, isReTweetQuoteTwitterLoyaltyTask } from './reTweetTwitterLoyaltyTask';
import { isSuggestionLoyaltyTask } from './suggestionLoyaltyTask';
import { isJoinDiscordLoyaltyTask } from './joinDiscordLoyaltyTask';
import { isRoleDiscordLoyaltyTask } from './roleDiscordLoyaltyTask';
import { isEmailLoyaltyTask } from './emailLoyaltyTask';
import { QuestTask } from '../../../../../db/entity';
import { QuestTaskType } from '../../../../types/interfaces/loyalty';
import { isJoinTelegramLoyaltyTask } from './joinTelegramLoyaltyTask';

export const isTaskCompleted = async (investorId: number, loyaltyTask: QuestTask, requestedBody: any | undefined) => {
  let status = false;
  switch (loyaltyTask.type) {
    case QuestTaskType.OpenQuiz:
      status = await isFulfilledLoyaltyTask(loyaltyTask, requestedBody);
      break;
    case QuestTaskType.VisitLink:
    case QuestTaskType.ReferralLink:
    case QuestTaskType.SignUp:
    case QuestTaskType.WatchVideo:
    case QuestTaskType.CompletedOnboarding:
      status = true;
      break;
    case QuestTaskType.OpenAnswerTask:
      status = await isSuggestionLoyaltyTask(requestedBody);
      break;
    case QuestTaskType.Email:
      status = isEmailLoyaltyTask(requestedBody);
      break;
    case QuestTaskType.FollowTwitter:
      status = await isFollowTwitterLoyaltyTask(investorId, loyaltyTask);
      break;
    case QuestTaskType.MentionTwitter:
      status = await isMentionTwitterLoyaltyTask(investorId, loyaltyTask);
      break;
    case QuestTaskType.ReTweetTwitter:
      status = await isReTweetTwitterLoyaltyTask(investorId, loyaltyTask);
      break;
    case QuestTaskType.QuoteReTweetTwitter:
      status = await isReTweetQuoteTwitterLoyaltyTask(investorId, loyaltyTask);
      break;
    case QuestTaskType.JoinDiscord:
      status = await isJoinDiscordLoyaltyTask(investorId, loyaltyTask);
      break;
    case QuestTaskType.RoleDiscord:
      status = await isRoleDiscordLoyaltyTask(investorId, loyaltyTask);
      break;
    case QuestTaskType.JoinTelegram:
      status = await isJoinTelegramLoyaltyTask(investorId, loyaltyTask);
      break;
  }
  return status;
};
