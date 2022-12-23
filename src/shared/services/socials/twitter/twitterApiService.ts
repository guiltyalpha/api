import { constants } from '../../../constants';
import { twitterTokenService } from './twitterTokenService';
import { twitterApiRequests } from './twitterApiRequests';
import { logger } from '../../../logger';
import axios from 'axios';
import { getConfig } from '../../../config';

const log = logger(__filename);
const { TWITTER_APP_BEARER_TOKEN } = getConfig();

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
    const { oauthAccessToken, oauthAccessTokenSecret, twitterId } = await twitterTokenService.getCredentials(
      investorId,
    );
    try {
      const result = await twitterApiRequests.fetchFollowersUsername(
        oauthAccessToken,
        oauthAccessTokenSecret,
        twitterId,
      );
      return result.users.map((aUser) => {
        return { username: aUser.screen_name };
      });
    } catch (error) {
      log.error(error, 'Error twitter api get friends');
      return [];
    }
  }

  async fetchFollowingIds(investorId: number) {
    const { oauthAccessToken, oauthAccessTokenSecret, twitterId } = await twitterTokenService.getCredentials(
      investorId,
    );
    try {
      const result = await twitterApiRequests.fetchFollowersIds(oauthAccessToken, oauthAccessTokenSecret, twitterId);
      return result.ids;
    } catch (error) {
      log.error(error, 'Error twitter api get Followers Ids');
      return [];
    }
  }

  async fetchMentions(investorId: number) {
    const { oauthAccessToken, oauthAccessTokenSecret, twitterId } = await twitterTokenService.getCredentials(
      investorId,
    );
    try {
      const result = await twitterApiRequests.fetchTimeline(oauthAccessToken, oauthAccessTokenSecret, twitterId);
      return result
        .filter((aTweet) => aTweet.entities.user_mentions.length > 0)
        .map((aTweet) => {
          return {
            tweetId: aTweet.id_str,
            mentionedAt: aTweet.created_at,
            mentionTwitterUserIds: aTweet.entities.user_mentions.map((anUser) => anUser.id_str),
            mentionTwitterUserNames: aTweet.entities.user_mentions.map((anUser) => anUser.screen_name),
          };
        });
    } catch (error) {
      log.error(error, 'Error twitter api get mentions');
      return [];
    }
  }

  async fetchReTweets(investorId: number, tweetId: string) {
    const { oauthAccessToken, oauthAccessTokenSecret } = await twitterTokenService.getCredentials(investorId);
    try {
      const result = await twitterApiRequests.fetchReTweets(oauthAccessToken, oauthAccessTokenSecret, tweetId);
      return result.map((aRecord) => aRecord.user.id_str);
    } catch (error) {
      log.error(error, 'Error twitter api get re tweets');
      return [];
    }
  }

  async fetchQuotReTweets(investorId: number, tweetId: string) {
    const { oauthAccessToken, oauthAccessTokenSecret } = await twitterTokenService.getCredentials(investorId);
    try {
      const result = await twitterApiRequests.fetchTimeline(oauthAccessToken, oauthAccessTokenSecret, tweetId);
      return result
        .filter((aRecord) => !!aRecord.quoted_status_id_str && aRecord.quoted_status_id_str === tweetId)
        .map((aRecord) => {
          return {
            createdAt: new Date(aRecord.created_at),
            tweetId: aRecord.id_str,
          };
        });
    } catch (error) {
      log.error(error, 'Error twitter api get quote re tweets');
      return [];
    }
  }

  async fetchListOfTweetStatus(investorId: number, tweetsId: string[]) {
    try {
      const { oauthAccessToken, oauthAccessTokenSecret } = await twitterTokenService.getCredentials(investorId);
      const { errors, data } = await twitterApiRequests.fetchTweetLookup(
        oauthAccessToken,
        oauthAccessTokenSecret,
        tweetsId.join(','),
      );

      if (errors) {
        log.error(errors, 'twitter api get tweet status');
        return [];
      }

      return data.map((resultTweetStatus) => {
        return {
          id: resultTweetStatus.id,
          likes: resultTweetStatus.public_metrics.like_count,
          reTweets: resultTweetStatus.public_metrics.retweet_count + resultTweetStatus.public_metrics.quote_count,
        };
      });
    } catch (error) {
      log.error(error, 'Error twitter api get tweet status');
      return [];
    }
  }

  async fetchTweetLikeUsers(investorId: number, tweetId: string, paginationToken?: string) {
    const { oauthAccessToken, oauthAccessTokenSecret } = await twitterTokenService.getCredentials(investorId);
    try {
      const result = await twitterApiRequests.fetchTweetLikesUsers(
        oauthAccessToken,
        oauthAccessTokenSecret,
        tweetId,
        paginationToken,
      );
      return result;
    } catch (error) {
      log.error(error, 'Error twitter api get tweet like users');
      throw new Error('Error twitter api get tweet like users');
    }
  }

  async fetchTweetReTweetUsers(investorId: number, tweetId: string, paginationToken?: string) {
    const { oauthAccessToken, oauthAccessTokenSecret } = await twitterTokenService.getCredentials(investorId);
    try {
      const result = await twitterApiRequests.fetchTweetReTweetUsers(
        oauthAccessToken,
        oauthAccessTokenSecret,
        tweetId,
        paginationToken,
      );
      return result;
    } catch (error) {
      log.error(error, 'Error twitter api get tweet like users');
      throw new Error('Error twitter api get tweet like users');
    }
  }

  async fetchTweetQuoteReTweetUsers(investorId: number, tweetId: string, paginationToken?: string) {
    const { oauthAccessToken, oauthAccessTokenSecret } = await twitterTokenService.getCredentials(investorId);
    try {
      const result = await twitterApiRequests.fetchTweetQuoteReTweetUsers(
        oauthAccessToken,
        oauthAccessTokenSecret,
        tweetId,
        paginationToken,
      );
      return result;
    } catch (error) {
      log.error(error, 'Error twitter api get tweet like users');
      throw new Error('Error twitter api get tweet like users');
    }
  }

  async fetchTwitterIdByUsername(username: string) {
    try {
      const { data } = await axios.get(constants.twitter.getApiUserUrl + 'by/username/' + username, {
        headers: {
          Authorization: `Bearer ${TWITTER_APP_BEARER_TOKEN}`,
        },
      });
      return data.data.id;
    } catch (error) {
      log.error(error.response?.data, 'Error twitter api get username');
      throw new Error('Error twitter api get username');
    }
  }

  async fetchUsernameByTwitterId(id: string): Promise<string> {
    try {
      const { data } = await axios.get(constants.twitter.getApiUserUrl + id, {
        headers: {
          Authorization: `Bearer ${TWITTER_APP_BEARER_TOKEN}`,
        },
      });
      return data.data.username;
    } catch (error) {
      log.error(error.response?.data, 'Error twitter api get username');
      throw new Error('Error twitter api get username');
    }
  }

  async fetchUserTimeline(investorId: number, userId: string) {
    const { oauthAccessToken, oauthAccessTokenSecret } = await twitterTokenService.getCredentials(investorId);
    try {
      const resultTimeline = await twitterApiRequests.fetchTimeline(oauthAccessToken, oauthAccessTokenSecret, userId);
      return resultTimeline;
    } catch (error) {
      log.error(error, 'Error twitter api get user timeline');
      throw new Error('Error twitter api  get user timeline');
    }
  }

  async fetchMentionsByQSearch(investorId: number, accountName: string) {
    const { oauthAccessToken, oauthAccessTokenSecret } = await twitterTokenService.getCredentials(investorId);
    try {
      const result = await twitterApiRequests.fetchTweetSearch(oauthAccessToken, oauthAccessTokenSecret, accountName);
      return result.statuses;
    } catch (error) {
      log.error(error, 'Error twitter api get user timeline');
      throw new Error('Error twitter api  get user timeline');
    }
  }
}

export const twitterApiService = new TwitterApiService();
