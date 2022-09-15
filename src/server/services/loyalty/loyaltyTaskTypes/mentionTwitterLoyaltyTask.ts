import { LoyaltyTask } from '../../../../db/entity';
import { MentionTwitterLoyaltyTaskBody } from '../../../../db/entity/interfaces/loyalty';
import { twitterGetMentionsService } from '../../../../shared/services/socials/twitter';
import { MentionTwitterLoyaltyTaskDto } from '../../../types/dto/loyalty/MentionTwitterLoyaltyTaskDto';
import { bodyValidator } from './bodyValidator';

export const isMentionTwitterLoyaltyTask = async (wallet: string, loyaltyTask: LoyaltyTask, body: any) => {
  const { userTwitterId } = await bodyValidator(MentionTwitterLoyaltyTaskDto, body);

  const loyaltyTaskBody = loyaltyTask.body as MentionTwitterLoyaltyTaskBody;

  const mentions = await twitterGetMentionsService(wallet, loyaltyTaskBody.mentionUserId);
  const isUserMentioned = !!mentions.find((aMention) => aMention.author_id === userTwitterId);

  return isUserMentioned;
};
