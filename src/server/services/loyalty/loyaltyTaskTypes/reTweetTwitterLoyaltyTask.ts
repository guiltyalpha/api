import { LoyaltyTask } from '../../../../db/entity';
import { ReTweetTwitterLoyaltyTaskBody } from '../../../../shared/interfaces';
import {
  twitterGetReTweetsService,
  twitterGetTwitterIdByWalletService,
} from '../../../../shared/services/socials/twitter';

export const isReTweetTwitterLoyaltyTask = async (wallet: string, loyaltyTask: LoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as ReTweetTwitterLoyaltyTaskBody;

  const reTweets = await twitterGetReTweetsService(wallet, loyaltyTaskBody.tweetId);
  const userTwitterId = await twitterGetTwitterIdByWalletService(wallet);

  const isUserReTweeted = !!reTweets.find((aReTweetId) => aReTweetId === userTwitterId);

  return isUserReTweeted;
};
