import { getConfig } from '../../../config';
import axios from 'axios';

const { SCRAPERAPI_KEY } = getConfig();
import { LoyaltyTask } from '../../../../db/entity';
import {
  MentionTwitterLoyaltyTaskBody,
  ReTweetQuoteTwitterLoyaltyTaskBody,
} from '../../../types/interfaces/loyalty/tasks';
import { twitterUserModel } from '../../../../db/models/twitterUserModel';

export async function isMentionTwitterLoyaltyTask(investorId: number, loyaltyTask: LoyaltyTask) {
  const twitterUser: any = await twitterUserModel.getByInvestorId(investorId);
  const loyaltyTaskBody = loyaltyTask.body as MentionTwitterLoyaltyTaskBody;
  const taskStartAt = loyaltyTask.startAt || loyaltyTask.loyaltyProject.startAt;

  const { data } = await axios({
    headers: { 'Content-Type': 'application/json' },
    method: 'GET',
    url: `https://api.scraperapi.com/structured/twitter/v2/search?api_key=${SCRAPERAPI_KEY}&query=${twitterUser.twitterUsername}`,
  });

  data.tweets = data.tweets.filter((tweet) => new Date(tweet.date) > taskStartAt);
  for (const tweet of data.tweets) {
    if (
      tweet.user_mentions &&
      tweet.user_mentions.some((mention) => mention.user_id === loyaltyTaskBody.mentionUserId)
    ) {
      return true;
    }
  }
  return false;
}

export async function isReTweetQuoteTwitterLoyaltyTask(investorId, loyaltyTask: LoyaltyTask) {
  const twitterUser: any = await twitterUserModel.getByInvestorId(investorId);
  const loyaltyTaskBody = loyaltyTask.body as ReTweetQuoteTwitterLoyaltyTaskBody;
  const taskStartAt = loyaltyTask.startAt || loyaltyTask.loyaltyProject.startAt;

  const { data } = await axios({
    headers: { 'Content-Type': 'application/json' },
    method: 'GET',
    url: `https://api.scraperapi.com/structured/twitter/v2/search?api_key=${SCRAPERAPI_KEY}&query=${twitterUser.twitterUsername}`,
  });

  data.tweets = data.tweets.filter((tweet) => new Date(tweet.date) > taskStartAt);

  for (const tweet of data.tweets) {
    if (tweet.quoted_tweet && tweet.quoted_tweet.tweet_id === loyaltyTaskBody.tweetId) {
      return true;
    }
  }

  return false;
}
