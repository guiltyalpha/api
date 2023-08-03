import { constants } from '../../config/constants';
import { twitterTokenModel } from '../../../db/models/twitterTokenModel';
import { twitterApiRequests } from '../apis/twitterApiRequests';
import { logger } from '../../services/logger';
import axios from 'axios';
import { getConfig } from '../../config';
import { NotFoundError, NotFoundErrorKeys } from '../../errors/NotFoundError';

const log = logger(__filename);
const { TWITTER_APP_BEARER_TOKEN, SCRAPERAPI_KEY } = getConfig();

class TwitterApiService {
  async fetchAuthUrl() {
    const { oauthRequestToken, oauthRequestTokenSecret } = await twitterApiRequests.fetchAuthRequestToken();

    return {
      authorizationUrl: `${constants.twitter.oauthRedirectLink}?oauth_token=${oauthRequestToken}`,
      oauthRequestToken,
      oauthRequestTokenSecret,
    };
  }

  fetchAuthData(authData) {
    return twitterApiRequests.fetchAuthAccessToken(authData);
  }

  async fetchFollowersUsername(investorId: number) {
    const { oauthAccessToken, oauthAccessTokenSecret, twitterId } = await twitterTokenModel.getCredentials(investorId);
    try {
      const result = await twitterApiRequests.fetchFollowers(oauthAccessToken, oauthAccessTokenSecret, twitterId);
      return result.data.map((aUser) => {
        return { username: aUser.username };
      });
    } catch (error) {
      log.error(error, 'Error twitter api get friends');
      throw error;
    }
  }

  async fetchFollowingIds(investorId: number) {
    const { oauthAccessToken, oauthAccessTokenSecret, twitterId } = await twitterTokenModel.getCredentials(investorId);
    try {
      const result = await twitterApiRequests.fetchFollowers(oauthAccessToken, oauthAccessTokenSecret, twitterId);
      return result.data.map((aUser) => aUser.id);
    } catch (error) {
      log.error(error, 'Error twitter api get Followers Ids');
      throw error;
    }
  }

  async fetchMentions(investorId) {
    try {
      const twitterUser: any = await twitterTokenModel.getByInvestorId(investorId);
      const apiUrl = `https://api.scraperapi.com/structured/twitter/v2/search?api_key=${SCRAPERAPI_KEY}&query=${twitterUser.twitterUsername}`;
      const response = await axios.get(apiUrl);

      const scraperApiData = response.data.tweets;
      return scraperApiData
        .filter((aTweet) => aTweet.user_mentions && aTweet.user_mentions.length > 0 && !aTweet.retweeted)
        .map((aTweet) => ({
          tweetId: aTweet.tweet_id,
          mentionedAt: aTweet.date,
          mentionTwitterUserIds: aTweet.user_mentions.map((anUser) => anUser.user_id),
        }));
    } catch (error) {
      log.error(error, 'Error twitter api get mentions');
      throw error;
    }
  }

  async fetchQuotReTweets(investorId: number, tweetId: string) {
    try {
      const twitterUser: any = await twitterTokenModel.getByInvestorId(investorId);
      const apiUrl = `https://api.scraperapi.com/structured/twitter/v2/search?api_key=${SCRAPERAPI_KEY}&query=${twitterUser.twitterUsername}`;
      const response = await axios.get(apiUrl);
      const scraperApiData = response.data.tweets;

      return scraperApiData
        .filter((aRecord) => !!aRecord.quoted_tweet && aRecord.quoted_tweet.tweet_id === tweetId)
        .map((aRecord) => {
          return {
            createdAt: new Date(aRecord.date),
            tweetId: aRecord.tweet_id,
          };
        });
    } catch (error) {
      log.error(error, 'Error twitter api get quote re tweets');
      throw error;
    }
  }

  async fetchTwitterIdByUsername(username: string) {
    try {
      const { data } = await axios.get(
        `https://api.scraperapi.com/structured/twitter/v2/profile?api_key=${SCRAPERAPI_KEY}&user=${username}`,
      );

      if (!data.user_id) {
        throw Error(`Can not find user ${username} with scraperapi`);
      }

      return data.user_id;
    } catch (error) {
      log.error(error.response?.data, 'Error twitter api get username');
      throw new NotFoundError(NotFoundErrorKeys.NotFound, error);
    }
  }
}

export const twitterApiService = new TwitterApiService();
