import { LoyaltyTask } from '../../../../../db/entity';
import { twitterTokenModel } from '../../../../../db/models/twitterTokenModel';
import {
  ReTweetQuoteTwitterLoyaltyTaskBody,
  ReTweetTwitterLoyaltyTaskBody,
} from '../../../../../shared/types/interfaces/loyalty/tasks';
import { twitterApiService } from '../../../../../shared/services/apis/twitter/twitterApiService';

export const isReTweetTwitterLoyaltyTask = async (investorId: number, loyaltyTask: LoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as ReTweetTwitterLoyaltyTaskBody;
  const reTweets = await twitterApiService.fetchReTweets(investorId, loyaltyTaskBody.tweetId);
  const { twitterId } = await twitterTokenModel.getByInvestorIdOrFail(investorId);

  const isUserReTweeted = !!reTweets.find((aReTweetId) => aReTweetId === twitterId);

  return isUserReTweeted;
};

export const isReTweetQuoteTwitterLoyaltyTask = async (investorId: number, loyaltyTask: LoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as ReTweetQuoteTwitterLoyaltyTaskBody;

  const reTweets = await twitterApiService.fetchQuotReTweets(investorId, loyaltyTaskBody.tweetId);

  return reTweets.length > 0;
};
