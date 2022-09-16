import { LoyaltyTask } from '../../../../db/entity';
import { ReTweetTwitterLoyaltyTaskBody } from '../../../../db/entity/interfaces/loyalty';
import {
  twitterGetReTweetsService,
  twitterGetTwitterIdByWalletService,
} from '../../../../shared/services/socials/twitter';

export const isReTweetTwitterLoyaltyTask = async (wallet: string, loyaltyTask: LoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as ReTweetTwitterLoyaltyTaskBody;

  const reTweets = await twitterGetReTweetsService(wallet, loyaltyTaskBody.tweetId);
  const userTwitterId = await twitterGetTwitterIdByWalletService(wallet);

  const isUserReTweeted = !!reTweets.find((aReTweet) => aReTweet.id === userTwitterId);

  return isUserReTweeted;
};
