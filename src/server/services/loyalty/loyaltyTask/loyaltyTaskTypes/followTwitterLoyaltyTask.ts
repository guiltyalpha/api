import { LoyaltyTask } from '../../../../../db/entity';
import { FollowTwitterLoyaltyTaskBody } from '../../../../../shared/interfaces/loyalty/tasks';
import {
  twitterGetFollowingUsernameService,
  twitterGetFollowingIdsService,
} from '../../../../../shared/services/socials/twitter';

export const isFollowTwitterLoyaltyTask = async (wallet: string, loyaltyTask: LoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as FollowTwitterLoyaltyTaskBody;

  if (loyaltyTaskBody.userId) {
    const usersFollowingIds = await twitterGetFollowingIdsService(wallet);
    return !!usersFollowingIds.find((followingId) => followingId === loyaltyTaskBody.userId);
  }

  const usersFollowingAccounts = await twitterGetFollowingUsernameService(wallet);
  return !!usersFollowingAccounts.find((anAccount) => anAccount.username === loyaltyTaskBody.username);
};
