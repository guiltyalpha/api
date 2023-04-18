import { QuestTask } from '../../../../../db/entity';
import { FollowTwitterLoyaltyTaskBody } from '../../../../types/interfaces/loyalty/tasks';
import { twitterApiService } from '../../../../../shared/services/apis/twitter/twitterApiService';

export const isFollowTwitterLoyaltyTask = async (investorId: number, loyaltyTask: QuestTask) => {
  const loyaltyTaskBody = loyaltyTask.body as unknown as FollowTwitterLoyaltyTaskBody;

  if (loyaltyTaskBody.userId) {
    const usersFollowingIds = await twitterApiService.fetchFollowingIds(investorId);
    return !!usersFollowingIds.find((followingId) => followingId === loyaltyTaskBody.userId);
  }

  const usersFollowingAccounts = await twitterApiService.fetchFollowersUsername(investorId);
  return !!usersFollowingAccounts.find((anAccount) => anAccount.username === loyaltyTaskBody.username);
};
