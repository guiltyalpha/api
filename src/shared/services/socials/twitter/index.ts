import { getRepository } from 'typeorm';
import axios, { AxiosError } from 'axios';

import { getConfig } from '../../../config';
import { constants } from '../../../constants';
import { LoyaltyProjectProgress, TwitterToken } from '../../../../db/entity';
import { TwitterTokenObject } from '../../../interfaces';
import { logger } from '../../../logger';
import { getInvestor } from '../../investor';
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

export const twitterGetOauthTokenAndUserService = async (twitterOauthDto, wallet: string) => {
  const { oauthAccessToken, oauthAccessTokenSecret, results } = await getOAuthAccessTokenWith(twitterOauthDto);

  await twitterSaveToken(
    {
      twitterId: results.user_id,
      oauthAccessToken,
      oauthAccessTokenSecret,
    },
    wallet,
  );
  return {
    twitterId: results.user_id,
    username: results.screen_name,
  };
};

export const twitterGetFollowingUsernameService = async (
  wallet: string,
): Promise<
  {
    username: string;
  }[]
> => {
  const { oauthAccessToken, oauthAccessTokenSecret, twitterId } = await twitterGetTokenObject(wallet);
  const result = await twitterAPIGetFollowersUsername(oauthAccessToken, oauthAccessTokenSecret, twitterId).catch(
    (error) => {
      log.error(error, 'Error twitter api get friends');
      throw new Error('Error twitter api get friends');
    },
  );
  return result.users.map((aUser) => {
    return { username: aUser.screen_name };
  });
};

export const twitterGetFollowingIdsService = async (wallet: string): Promise<string[]> => {
  const { oauthAccessToken, oauthAccessTokenSecret, twitterId } = await twitterGetTokenObject(wallet);
  const result = await twitterAPIGetFollowersIds(oauthAccessToken, oauthAccessTokenSecret, twitterId).catch((error) => {
    log.error(error, 'Error twitter api get friends');
    throw new Error('Error twitter api get friends');
  });
  return result.ids;
};

export const twitterGetMentionsService = async (
  wallet: string,
): Promise<
  {
    tweetId: string;
    mentionTwitterUserIds: string[];
    mentionTwitterUserNames: string[];
    mentionedAt: string;
  }[]
> => {
  const { oauthAccessToken, oauthAccessTokenSecret, twitterId } = await twitterGetTokenObject(wallet);
  const result = await twitterAPIGetUserTimeline(oauthAccessToken, oauthAccessTokenSecret, twitterId).catch((error) => {
    log.error(error, 'Error twitter api get user timeline');
    throw new Error('Error twitter api  get user timeline');
  });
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
};

export const twitterGetReTweetsService = async (wallet: string, tweetId: string): Promise<Array<string>> => {
  const { oauthAccessToken, oauthAccessTokenSecret, twitterId } = await twitterGetTokenObject(wallet);
  const resultRetweets = await twitterAPIGetReTweets(oauthAccessToken, oauthAccessTokenSecret, tweetId).catch(
    (error) => {
      log.error(error, 'Error twitter api get Re Tweeters');
      throw new Error('Error twitter api  get Re Tweeters');
    },
  );
  return resultRetweets.map((aRecord) => aRecord.user.id_str);
};

export const twitterGetQuoteReTweetsService = async (
  wallet: string,
  tweetId: string,
): Promise<
  Array<{
    createdAt: Date;
    tweetId: string;
  }>
> => {
  const { oauthAccessToken, oauthAccessTokenSecret, twitterId } = await twitterGetTokenObject(wallet);
  const resultTimeline = await twitterAPIGetUserTimeline(oauthAccessToken, oauthAccessTokenSecret, twitterId).catch(
    (error) => {
      log.error(error, 'Error twitter api get user timeline');
      throw new Error('Error twitter api  get user timeline');
    },
  );
  return resultTimeline
    .filter((aRecord) => !!aRecord.quoted_status_id_str && aRecord.quoted_status_id_str === tweetId)
    .map((aRecord) => {
      return {
        createdAt: new Date(aRecord.created_at),
        tweetId: aRecord.id_str,
      };
    });
};

export const twitterGetTweetStatusService = async (wallet: string, tweetId: string) => {
  const { oauthAccessToken, oauthAccessTokenSecret } = await twitterGetTokenObject(wallet);
  const resultTweetStatus = await twitterAPIGetTweetStatus(oauthAccessToken, oauthAccessTokenSecret, tweetId).catch(
    (error) => {
      log.error(error, 'Error twitter api get tweet status');
      throw new Error('Error twitter api get tweet status');
    },
  );
  return {
    likes: resultTweetStatus.favorite_count,
    reTweets: resultTweetStatus.retweet_count,
  };
};

export const twitterGetListOfTweetStatusService = async (
  wallet: string,
  tweetsId: string[],
): Promise<TweetStatus[]> => {
  try {
    const { oauthAccessToken, oauthAccessTokenSecret } = await twitterGetTokenObject(wallet);
    const { errors, data } = await twitterAPIGetTweetLookup(
      oauthAccessToken,
      oauthAccessTokenSecret,
      tweetsId.join(','),
    );

    if (errors) {
      // log.error(errors, 'twitter api get tweet status');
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

export const twitterGetTweetLikesUsersService = async (wallet: string, tweetId: string, paginationToken?: string) => {
  const { oauthAccessToken, oauthAccessTokenSecret } = await twitterGetTokenObject(wallet);
  const data = await twitterAPIGetTweetLikesUsers(
    oauthAccessToken,
    oauthAccessTokenSecret,
    tweetId,
    paginationToken,
  ).catch((error) => {
    log.error(error, 'Error twitter api get tweet like users');
    throw new Error('Error twitter api get tweet like users');
  });
  return data;
};

export const twitterGetTweetReTweetsUsersService = async (
  wallet: string,
  tweetId: string,
  paginationToken?: string,
) => {
  const { oauthAccessToken, oauthAccessTokenSecret } = await twitterGetTokenObject(wallet);
  const data = await twitterAPIGetTweetReTweetsUsers(
    oauthAccessToken,
    oauthAccessTokenSecret,
    tweetId,
    paginationToken,
  ).catch((error) => {
    log.error(error, 'Error twitter api get tweet re tweets users');
    throw new Error('Error twitter api get tweet re tweets users');
  });
  return data;
};

export const twitterGetTweetQuoteReTweetsUsersService = async (
  wallet: string,
  tweetId: string,
  paginationToken?: string,
) => {
  const { oauthAccessToken, oauthAccessTokenSecret } = await twitterGetTokenObject(wallet);
  const data = await twitterAPIGetTweetQuoteReTweetsUsers(
    oauthAccessToken,
    oauthAccessTokenSecret,
    tweetId,
    paginationToken,
  ).catch((error) => {
    log.error(error, 'Error twitter api get tweet re tweets users');
    throw new Error('Error twitter api get tweet re tweets users');
  });
  const arrayOfTweets = data.data || [];
  return {
    data:
      arrayOfTweets.map((tweet) => {
        return { id: tweet.author_id };
      }) || [],
    meta: data.meta,
  };
};

export const getTwitterIdByUsername = async (username: string) => {
  const { data } = await axios
    .get(constants.twitter.getApiUserUrl + 'by/username/' + username, {
      headers: {
        Authorization: `Bearer ${TWITTER_APP_BEARER_TOKEN}`,
      },
    })
    .catch((error: AxiosError) => {
      log.error(error.response?.data, 'Error twitter api get username');
      throw new Error('Error twitter api get username');
    });
  return data.data.id;
};

export const getUsernameByTwitterId = async (id: string): Promise<string> => {
  const { data } = await axios
    .get(constants.twitter.getApiUserUrl + id, {
      headers: {
        Authorization: `Bearer ${TWITTER_APP_BEARER_TOKEN}`,
      },
    })
    .catch((error: AxiosError) => {
      log.error(error.response?.data, 'Error twitter api get username');
      throw new Error('Error twitter api get username');
    });
  return data.data.username;
};

export const twitterGetTwitterIdByWalletService = async (wallet: string) => {
  const { twitterId } = await twitterGetTokenObject(wallet);
  return twitterId;
};

export const twitterGetTokenObject = async (wallet: string) => {
  const twitterToken = await twitterGetToken(wallet);
  if (!twitterToken) throw new Error(`'twitterToken doesn't exist with this wallet`);

  return twitterToken;
};

export const twitterGetUserTimelineService = async (wallet: string, userId: string) => {
  const { oauthAccessToken, oauthAccessTokenSecret, twitterId } = await twitterGetTokenObject(wallet);
  const resultTimeline = await twitterAPIGetUserTimeline(oauthAccessToken, oauthAccessTokenSecret, userId).catch(
    (error) => {
      log.error(error, 'Error twitter api get user timeline');
      throw new Error('Error twitter api  get user timeline');
    },
  );
  return resultTimeline;
};

export const twitterGetMentionsByQService = async (wallet: string, accountName: string) => {
  const { oauthAccessToken, oauthAccessTokenSecret } = await twitterGetTokenObject(wallet);
  const result = await twitterAPIGetTweetSearch(oauthAccessToken, oauthAccessTokenSecret, accountName).catch(
    (error) => {
      log.error(error, 'Error twitter api get user timeline');
      throw new Error('Error twitter api  get user timeline');
    },
  );
  return result.statuses;
};

const twitterSaveToken = async (tokenObject: TwitterTokenObject, wallet: string) => {
  let twitterToken = await twitterGetToken(wallet);

  if (!twitterToken) {
    const investor = await getInvestor(wallet);
    if (!investor) throw new Error(`investor with wallet doesn't exist`);
    twitterToken = new TwitterToken();
    twitterToken.investor = investor;
  }

  twitterToken.twitterId = tokenObject.twitterId;
  twitterToken.oauthAccessToken = tokenObject.oauthAccessToken;
  twitterToken.oauthAccessTokenSecret = tokenObject.oauthAccessTokenSecret;

  await getRepository(TwitterToken).save(twitterToken);
};

const twitterGetToken = async (wallet: string) => {
  return getRepository(TwitterToken).findOne({
    relations: ['investor'],
    where: {
      investor: {
        wallet,
      },
    },
  });
};
