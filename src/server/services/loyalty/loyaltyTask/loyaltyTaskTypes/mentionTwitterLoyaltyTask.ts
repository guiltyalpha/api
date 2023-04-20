import { QuestTask } from '../../../../../db/entity';
import { MentionTwitterLoyaltyTaskBody } from '../../../../types/interfaces/loyalty/tasks';
import { twitterApiService } from '../../../../../shared/services/apis/twitter/twitterApiService';

export const isMentionTwitterLoyaltyTask = async (investorId: number, loyaltyTask: QuestTask) => {
  const loyaltyTaskBody = loyaltyTask.body as unknown as MentionTwitterLoyaltyTaskBody;

  const taskStartAt = loyaltyTask.startAt || loyaltyTask.project.startAt;

  const walletMentions = await twitterApiService.fetchMentions(investorId);
  const isUserMentioned = !!walletMentions
    .filter((aMention) => new Date(aMention.mentionedAt) > taskStartAt)
    .find((aMention) => aMention.mentionTwitterUserIds.includes(loyaltyTaskBody.mentionUserId));
  return isUserMentioned;
};
