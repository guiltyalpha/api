import axios, { AxiosError } from 'axios';

import { getConfig } from '../../../config';
import { constants } from '../../../constants';
import { logger } from '../../../logger';
import {
  getOAuthAccessTokenWith,
  getOAuthRequestToken,
  twitterAPIGetFollowersIds,
  twitterAPIGetFollowersUsername,
  twitterAPIGetReTweets,
  twitterAPIGetTweetLikesUsers,
  twitterAPIGetTweetLookup,
  twitterAPIGetTweetQuoteReTweetsUsers,
  twitterAPIGetTweetReTweetsUsers,
  twitterAPIGetTweetSearch,
  twitterAPIGetTweetStatus,
  twitterAPIGetUserTimeline,
} from './twitterAPI';
import { TweetStatus } from '../../../interfaces/loyalty';
import { twitterTokenService } from '../twitterTokenService';

const { TWITTER_APP_BEARER_TOKEN } = getConfig();

const log = logger(__filename);

export const twitterGenerateLoginUrlService = async () => {
  const { oauthRequestToken, oauthRequestTokenSecret } = await getOAuthRequestToken();

  return {
    authorizationUrl: `${constants.twitter.oauthRedirectLink}?oauth_token=${oauthRequestToken}`,
    oauthRequestToken,
    oauthRequestTokenSecret,
  };
};

export const twitterGetOauthTokenService = (TwitterEntryDto) => {
  return getOAuthAccessTokenWith(TwitterEntryDto);
};

export const twitterGetFollowingUsernameService = async (
  investorId: number,
): Promise<
  {
    username: string;
  }[]
> => {
  const { oauthAccessToken, oauthAccessTokenSecret, twitterId } = await twitterTokenService.getCredentials(investorId);
  try {
    const result = await twitterAPIGetFollowersUsername(oauthAccessToken, oauthAccessTokenSecret, twitterId);
    return result.users.map((aUser) => {
      return { username: aUser.screen_name };
    });
  } catch (error) {
    log.error(error, 'Error twitter api get friends');
    throw new Error('Error twitter api get friends');
  }
};

export const twitterGetFollowingIdsService = async (investorId: number): Promise<string[]> => {
  const { oauthAccessToken, oauthAccessTokenSecret, twitterId } = await twitterTokenService.getCredentials(investorId);
  try {
    const result = await twitterAPIGetFollowersIds(oauthAccessToken, oauthAccessTokenSecret, twitterId);
    return result.ids;
  } catch (error) {
    log.error(error, 'Error twitter api get friends');
    throw new Error('Error twitter api get friends');
  }
};

export const twitterGetMentionsService = async (
  investorId: number,
): Promise<
  {
    tweetId: string;
    mentionTwitterUserIds: string[];
    mentionTwitterUserNames: string[];
    mentionedAt: string;
  }[]
> => {
  const { oauthAccessToken, oauthAccessTokenSecret, twitterId } = await twitterTokenService.getCredentials(investorId);
  try {
    const result = await twitterAPIGetUserTimeline(oauthAccessToken, oauthAccessTokenSecret, twitterId);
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
    log.error(error, 'Error twitter api get user timeline');
    throw new Error('Error twitter api  get user timeline');
  }
};

export const twitterGetReTweetsService = async (investorId: number, tweetId: string): Promise<Array<string>> => {
  const { oauthAccessToken, oauthAccessTokenSecret } = await twitterTokenService.getCredentials(investorId);
  try {
    const resultRetweets = await twitterAPIGetReTweets(oauthAccessToken, oauthAccessTokenSecret, tweetId);
    return resultRetweets.map((aRecord) => aRecord.user.id_str);
  } catch (error) {
    log.error(error, 'Error twitter api get Re Tweeters');
    throw new Error('Error twitter api  get Re Tweeters');
  }
};

export const twitterGetQuoteReTweetsService = async (
  investorId: number,
  tweetId: string,
): Promise<
  Array<{
    createdAt: Date;
    tweetId: string;
  }>
> => {
  const { oauthAccessToken, oauthAccessTokenSecret, twitterId } = await twitterTokenService.getCredentials(investorId);
  try {
    const resultTimeline = await twitterAPIGetUserTimeline(oauthAccessToken, oauthAccessTokenSecret, twitterId);
    return resultTimeline
      .filter((aRecord) => !!aRecord.quoted_status_id_str && aRecord.quoted_status_id_str === tweetId)
      .map((aRecord) => {
        return {
          createdAt: new Date(aRecord.created_at),
          tweetId: aRecord.id_str,
        };
      });
  } catch (error) {
    log.error(error, 'Error twitter api get user timeline');
    throw new Error('Error twitter api  get user timeline');
  }
};

export const twitterGetTweetStatusService = async (investorId: number, tweetId: string) => {
  const { oauthAccessToken, oauthAccessTokenSecret } = await twitterTokenService.getCredentials(investorId);
  try {
    const resultTweetStatus = await twitterAPIGetTweetStatus(oauthAccessToken, oauthAccessTokenSecret, tweetId);
    return {
      likes: resultTweetStatus.favorite_count,
      reTweets: resultTweetStatus.retweet_count,
    };
  } catch (error) {
    log.error(error, 'Error twitter api get tweet status');
    throw new Error('Error twitter api get tweet status');
  }
};

export const twitterGetListOfTweetStatusService = async (
  investorId: number,
  tweetsId: string[],
): Promise<TweetStatus[]> => {
  try {
    const { oauthAccessToken, oauthAccessTokenSecret } = await twitterTokenService.getCredentials(investorId);
    const { errors, data } = await twitterAPIGetTweetLookup(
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
    throw new Error('Error twitter api get tweet status');
  }
};

export const twitterGetTweetLikesUsersService = async (
  investorId: number,
  tweetId: string,
  paginationToken?: string,
) => {
  const { oauthAccessToken, oauthAccessTokenSecret } = await twitterTokenService.getCredentials(investorId);
  try {
    const data = await twitterAPIGetTweetLikesUsers(oauthAccessToken, oauthAccessTokenSecret, tweetId, paginationToken);
    return data;
  } catch (error) {
    log.error(error, 'Error twitter api get tweet like users');
    throw new Error('Error twitter api get tweet like users');
  }
};

export const twitterGetTweetReTweetsUsersService = async (
  investorId: number,
  tweetId: string,
  paginationToken?: string,
) => {
  const { oauthAccessToken, oauthAccessTokenSecret } = await twitterTokenService.getCredentials(investorId);
  try {
    const data = await twitterAPIGetTweetReTweetsUsers(
      oauthAccessToken,
      oauthAccessTokenSecret,
      tweetId,
      paginationToken,
    );
    return data;
  } catch (error) {
    log.error(error, 'Error twitter api get tweet re tweets users');
    throw new Error('Error twitter api get tweet re tweets users');
  }
};

export const twitterGetTweetQuoteReTweetsUsersService = async (
  investorId: number,
  tweetId: string,
  paginationToken?: string,
) => {
  const { oauthAccessToken, oauthAccessTokenSecret } = await twitterTokenService.getCredentials(investorId);
  try {
    const data = await twitterAPIGetTweetQuoteReTweetsUsers(
      oauthAccessToken,
      oauthAccessTokenSecret,
      tweetId,
      paginationToken,
    );
    const arrayOfTweets = data.data || [];
    return {
      data:
        arrayOfTweets.map((tweet) => {
          return { id: tweet.author_id };
        }) || [],
      meta: data.meta,
    };
  } catch (error) {
    log.error(error, 'Error twitter api get tweet re tweets users');
    throw new Error('Error twitter api get tweet re tweets users');
  }
};

export const getTwitterIdByUsername = async (username: string) => {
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
};

export const getUsernameByTwitterId = async (id: string): Promise<string> => {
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
};

export const twitterGetTwitterIdByWalletService = async (investorId: number) => {
  const { twitterId } = await twitterTokenService.getCredentials(investorId);
  return twitterId;
};

export const twitterGetUserTimelineService = async (investorId: number, userId: string) => {
  const { oauthAccessToken, oauthAccessTokenSecret, twitterId } = await twitterTokenService.getCredentials(investorId);
  try {
    const resultTimeline = await twitterAPIGetUserTimeline(oauthAccessToken, oauthAccessTokenSecret, userId);
    return resultTimeline;
  } catch (error) {
    log.error(error, 'Error twitter api get user timeline');
    throw new Error('Error twitter api  get user timeline');
  }
};

export const twitterGetMentionsByQService = async (investorId: number, accountName: string) => {
  const { oauthAccessToken, oauthAccessTokenSecret } = await twitterTokenService.getCredentials(investorId);
  try {
    const result = await twitterAPIGetTweetSearch(oauthAccessToken, oauthAccessTokenSecret, accountName);
    return result.statuses;
  } catch (error) {
    log.error(error, 'Error twitter api get tweet search');
    throw new Error('Error twitter api get tweet search');
  }
};
