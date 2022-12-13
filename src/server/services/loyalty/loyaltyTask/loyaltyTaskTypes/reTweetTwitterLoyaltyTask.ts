import { LoyaltyTask } from '../../../../../db/entity';
import {
  ReTweetQuoteTwitterLoyaltyTaskBody,
  ReTweetTwitterLoyaltyTaskBody,
} from '../../../../../shared/interfaces/loyalty/tasks';
import {
  twitterGetQuoteReTweetsService,
  twitterGetReTweetsService,
  twitterGetTwitterIdByWalletService,
} from '../../../../../shared/services/socials/twitter';

export const isReTweetTwitterLoyaltyTask = async (investorId: number, loyaltyTask: LoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as ReTweetTwitterLoyaltyTaskBody;

  const reTweets = await twitterGetReTweetsService(investorId, loyaltyTaskBody.tweetId);
  const userTwitterId = await twitterGetTwitterIdByWalletService(investorId);

  const isUserReTweeted = !!reTweets.find((aReTweetId) => aReTweetId === userTwitterId);

  return isUserReTweeted;
};

export const isReTweetQuoteTwitterLoyaltyTask = async (investorId: number, loyaltyTask: LoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as ReTweetQuoteTwitterLoyaltyTaskBody;

  const reTweets = await twitterGetQuoteReTweetsService(investorId, loyaltyTaskBody.tweetId);

  return reTweets.length > 0;
};
