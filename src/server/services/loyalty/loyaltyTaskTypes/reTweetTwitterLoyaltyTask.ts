import { LoyaltyTask } from '../../../../db/entity';
import {
  ReTweetQuoteTwitterLoyaltyTaskBody,
  ReTweetTwitterLoyaltyTaskBody,
} from '../../../../shared/interfaces/loyalty';
import {
  twitterGetQuoteReTweetsService,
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

export const isReTweetQuoteTwitterLoyaltyTask = async (wallet: string, loyaltyTask: LoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as ReTweetQuoteTwitterLoyaltyTaskBody;

  const reTweets = await twitterGetQuoteReTweetsService(wallet, loyaltyTaskBody.tweetId);
  const userTwitterId = await twitterGetTwitterIdByWalletService(wallet);

  const isUserReTweeted = !!reTweets.find((aReTweetId) => aReTweetId === userTwitterId);

  return isUserReTweeted;
};
