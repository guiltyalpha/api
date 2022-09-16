import { LoyaltyTask } from '../../../../db/entity';
import { FollowTwitterLoyaltyTaskBody } from '../../../../db/entity/interfaces/loyalty';
import { twitterGetFollowingService } from '../../../../shared/services/socials/twitter';

export const isFollowTwitterLoyaltyTask = async (wallet: string, loyaltyTask: LoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as FollowTwitterLoyaltyTaskBody;

  const usersFollowing = await twitterGetFollowingService(wallet);
  const isUserFollowed = !!usersFollowing.find((anAccount) => anAccount.username === loyaltyTaskBody.username);

  return isUserFollowed;
};
