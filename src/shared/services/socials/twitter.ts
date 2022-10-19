import { getRepository } from 'typeorm';
import axios, { AxiosError } from 'axios';
import { OAuth } from 'oauth';

import { getConfig } from '../../config';
import { constants } from '../../constants';
import { TwitterToken } from '../../../db/entity';
import { TwitterTokenObject } from '../../interfaces';
import { logger } from '../../logger';
import { getInvestor } from '../investor';

const { TWITTER_CONSUMER_KEY, TWITTER_CALLBACK_URL, TWITTER_CONSUMER_SECRET, TWITTER_APP_BEARER_TOKEN } = getConfig();

const oauthConsumer = new OAuth(
  constants.twitter.oauthRequest,
  constants.twitter.oauthAccess,
  TWITTER_CONSUMER_KEY,
  TWITTER_CONSUMER_SECRET,
  '1.0A',
  TWITTER_CALLBACK_URL,
  'HMAC-SHA1',
);

const log = logger(__filename);

function getOAuthRequestToken(): Promise<{ oauthRequestToken: string; oauthRequestTokenSecret: string; results }> {
  return new Promise((resolve, reject) => {
    oauthConsumer.getOAuthRequestToken((error, oauthRequestToken, oauthRequestTokenSecret, results) =>
      error
        ? reject(new Error('Error getting OAuth request token'))
        : resolve({ oauthRequestToken, oauthRequestTokenSecret, results }),
    );
  });
}

function getOAuthAccessTokenWith(twitterOauthDto: {
  oauthRequestToken: string;
  oauthRequestTokenSecret: string;
  oauthVerifier: string;
}): Promise<{ oauthAccessToken: string; oauthAccessTokenSecret: string; results }> {
  return new Promise((resolve, reject) => {
    oauthConsumer.getOAuthAccessToken(
      twitterOauthDto.oauthRequestToken,
      twitterOauthDto.oauthRequestTokenSecret,
      twitterOauthDto.oauthVerifier,
      function (error, oauthAccessToken, oauthAccessTokenSecret, results) {
        return error
          ? reject(new Error('Error getting OAuth access token'))
          : resolve({ oauthAccessToken, oauthAccessTokenSecret, results });
      },
    );
  });
}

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

const twitterAPIGetFollowersUsername = (
  oauthAccessToken: string,
  oauthAccessTokenSecret: string,
  userId: string,
): Promise<{
  users: any;
  previous_cursor: number;
  previous_cursor_str: string;
  next_cursor: number;
  next_cursor_str: string;
}> =>
  new Promise((resolve, reject) => {
    oauthConsumer.get(
      `${constants.twitter.getApiFriendsList}?user_id=${userId}&count=200`,
      oauthAccessToken,
      oauthAccessTokenSecret,
      (error, data, res) => {
        if (error || !data) return reject(error);
        resolve(JSON.parse(data.toString()));
      },
    );
  });

const twitterAPIGetFollowersIds = (
  oauthAccessToken: string,
  oauthAccessTokenSecret: string,
  userId: string,
): Promise<{
  ids: string[];
  previous_cursor: number;
  previous_cursor_str: string;
  next_cursor: number;
  next_cursor_str: string;
}> =>
  new Promise((resolve, reject) => {
    oauthConsumer.get(
      `${constants.twitter.getApiFriendsIds}?user_id=${userId}&count=5000&stringify_ids=true`,
      oauthAccessToken,
      oauthAccessTokenSecret,
      (error, data, res) => {
        if (error || !data) return reject(error);
        resolve(JSON.parse(data.toString()));
      },
    );
  });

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

const twitterAPIGetUserTimeline = (
  oauthAccessToken: string,
  oauthAccessTokenSecret: string,
  userId: string,
): Promise<
  {
    created_at: string;
    in_reply_to_user_id_str: string;
    in_reply_to_screen_name: string;
    is_quote_status: boolean;
    user: any;
  }[]
> =>
  new Promise((resolve, reject) => {
    oauthConsumer.get(
      `${constants.twitter.getApiUserTimeline}?user_id=${userId}&count=200&trim_user=1&exclude_replies=false&include_rts=false`,
      oauthAccessToken,
      oauthAccessTokenSecret,
      (error, data, res) => {
        if (error || !data) return reject(error);
        resolve(JSON.parse(data.toString()));
      },
    );
  });

export const twitterGetMentionsService = async (
  wallet: string,
): Promise<{ userTwitterId: string; userTwitterName: string; mentionedAt: string }[]> => {
  const { oauthAccessToken, oauthAccessTokenSecret, twitterId } = await twitterGetTokenObject(wallet);
  const result = await twitterAPIGetUserTimeline(oauthAccessToken, oauthAccessTokenSecret, twitterId).catch((error) => {
    log.error(error, 'Error twitter api get user timeline');
    throw new Error('Error twitter api  get user timeline');
  });
  return result.map((anUser) => {
    return {
      userTwitterId: anUser.in_reply_to_user_id_str,
      userTwitterName: anUser.in_reply_to_screen_name,
      mentionedAt: anUser.created_at,
    };
  });
};

const twitterAPIGetReTweets = (
  oauthAccessToken: string,
  oauthAccessTokenSecret: string,
  tweetId: string,
): Promise<
  {
    user: any;
  }[]
> =>
  new Promise((resolve, reject) => {
    oauthConsumer.get(
      `${constants.twitter.getApiTweetReTweet}/${tweetId}.json?&count=100`,
      oauthAccessToken,
      oauthAccessTokenSecret,
      (error, data, res) => {
        if (error || !data) return reject(error);
        resolve(JSON.parse(data.toString()));
      },
    );
  });

export const twitterGetReTweetsService = async (wallet: string, tweetId: string): Promise<Array<string>> => {
  const { oauthAccessToken, oauthAccessTokenSecret, twitterId } = await twitterGetTokenObject(wallet);
  const result: string[] = [];
  const resultRetweets = await twitterAPIGetReTweets(oauthAccessToken, oauthAccessTokenSecret, tweetId).catch(
    (error) => {
      log.error(error, 'Error twitter api get Re Tweeters');
      throw new Error('Error twitter api  get Re Tweeters');
    },
  );
  return resultRetweets.map((aRecord) => aRecord.user.id_str);
};

export const twitterGetQuoteReTweetsService = async (wallet: string, tweetId: string): Promise<Array<string>> => {
  const { oauthAccessToken, oauthAccessTokenSecret, twitterId } = await twitterGetTokenObject(wallet);
  const resultTimeline = await twitterAPIGetUserTimeline(oauthAccessToken, oauthAccessTokenSecret, twitterId).catch(
    (error) => {
      log.error(error, 'Error twitter api get user timeline');
      throw new Error('Error twitter api  get user timeline');
    },
  );
  return resultTimeline.filter((aRecord) => aRecord.is_quote_status).map((aRecord) => aRecord.user.id_str);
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

export const twitterGetTwitterIdByWalletService = async (wallet: string) => {
  const { twitterId } = await twitterGetTokenObject(wallet);
  return twitterId;
};

const twitterGetTokenObject = async (wallet: string) => {
  const twitterToken = await twitterGetToken(wallet);
  if (!twitterToken) throw new Error(`'twitterToken doesn't exist with this wallet`);

  return twitterToken;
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
