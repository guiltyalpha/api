import { QuestTask } from '../../../../../db/entity';
import { twitterTokenModel } from '../../../../../db/models/twitterTokenModel';
import { twitterApiService } from '../../../../../shared/services/apis/twitter/twitterApiService';
import { QuoteRetweetTwitterTask } from '../../../../../db/entity/v2/QuestTaskBody/TwitterTasks';

export const isReTweetTwitterLoyaltyTask = async (investorId: number, loyaltyTask: QuestTask) => {
  const loyaltyTaskBody = loyaltyTask.body as QuoteRetweetTwitterTask;
  const reTweets = await twitterApiService.fetchReTweets(investorId, loyaltyTaskBody.tweetId);
  const { twitterId } = await twitterTokenModel.getByInvestorIdOrFail(investorId);

  const isUserReTweeted = !!reTweets.find((aReTweetId) => aReTweetId === twitterId);

  return isUserReTweeted;
};

export const isReTweetQuoteTwitterLoyaltyTask = async (investorId: number, loyaltyTask: QuestTask) => {
  const loyaltyTaskBody = loyaltyTask.body as QuoteRetweetTwitterTask;

  const reTweets = await twitterApiService.fetchQuotReTweets(investorId, loyaltyTaskBody.tweetId);

  return reTweets.length > 0;
};
