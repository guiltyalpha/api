import { LoyaltyTask } from '../../../../db/entity';
import { MentionTwitterLoyaltyTaskBody } from '../../../../db/entity/interfaces/loyalty';
import {
  twitterGetMentionsService,
  twitterGetTwitterIdByWalletService,
} from '../../../../shared/services/socials/twitter';

export const isMentionTwitterLoyaltyTask = async (wallet: string, loyaltyTask: LoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as MentionTwitterLoyaltyTaskBody;

  const userTwitterId = await twitterGetTwitterIdByWalletService(wallet);
  const mentions = await twitterGetMentionsService(wallet, loyaltyTaskBody.mentionUserId);
  const isUserMentioned = !!mentions.find((aMention) => aMention.author_id === userTwitterId);

  return isUserMentioned;
};
