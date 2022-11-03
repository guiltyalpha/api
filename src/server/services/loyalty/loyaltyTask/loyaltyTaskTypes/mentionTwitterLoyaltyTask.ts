import { LoyaltyTask } from '../../../../../db/entity';
import { MentionTwitterLoyaltyTaskBody } from '../../../../../shared/interfaces/loyalty/tasks';
import { twitterGetMentionsService } from '../../../../../shared/services/socials/twitter';

export const isMentionTwitterLoyaltyTask = async (wallet: string, loyaltyTask: LoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as MentionTwitterLoyaltyTaskBody;

  const taskStartAt = loyaltyTask.startAt || loyaltyTask.loyaltyProject.startAt;

  const walletMentions = await twitterGetMentionsService(wallet);
  const isUserMentioned = !!walletMentions
    .filter((aMention) => new Date(aMention.mentionedAt) > taskStartAt)
    .find((aMention) => aMention.mentionTwitterUserIds.includes(loyaltyTaskBody.mentionUserId));
  return isUserMentioned;
};
