import { LoyaltyTask } from '../../../../../db/entity';
import { FollowTwitterLoyaltyTaskBody } from '../../../../../shared/interfaces/loyalty/tasks';
import {
  twitterGetFollowingUsernameService,
  twitterGetFollowingIdsService,
} from '../../../../../shared/services/socials/twitter';

export const isFollowTwitterLoyaltyTask = async (investorId: number, loyaltyTask: LoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as FollowTwitterLoyaltyTaskBody;

  if (loyaltyTaskBody.userId) {
    const usersFollowingIds = await twitterGetFollowingIdsService(investorId);
    return !!usersFollowingIds.find((followingId) => followingId === loyaltyTaskBody.userId);
  }

  const usersFollowingAccounts = await twitterGetFollowingUsernameService(investorId);
  return !!usersFollowingAccounts.find((anAccount) => anAccount.username === loyaltyTaskBody.username);
};
