import { LoyaltyTask } from '../../../../db/entity';
import { FollowTwitterLoyaltyTaskBody } from '../../../../db/entity/interfaces/loyalty';
import { FollowTwitterLoyaltyTaskDto } from '../../../types/dto/loyalty/FollowTwitterLoyaltyTaskDto';
import { twitterGetFollowingService } from '../../socials/twitter';
import { bodyValidator } from './bodyValidator';

export const isFollowTwitterLoyaltyTask = async (wallet: string, loyaltyTask: LoyaltyTask, body: any) => {
  const { userTwitterId } = await bodyValidator(FollowTwitterLoyaltyTaskDto, body);

  const loyaltyTaskBody = loyaltyTask.body as FollowTwitterLoyaltyTaskBody;

  const usersFollowing = await twitterGetFollowingService(wallet, userTwitterId);
  const isUserFollowed = !!usersFollowing.find((anAccount) => anAccount.username === loyaltyTaskBody.username);

  return isUserFollowed;
};
