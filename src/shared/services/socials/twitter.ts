import { URLSearchParams } from 'url';
import { getRepository } from 'typeorm';
import axios, { AxiosError } from 'axios';

import { getConfig } from '../../config';
import { constants } from '../../constants';
import { TwitterToken } from '../../../db/entity';
import { TwitterTokenObject } from '../../interfaces';
import { logger } from '../../logger';
import { getInvestor } from '../investor';
import { SocialAuthError } from '../../errors/SocialAuthError';

const log = logger(__filename);

const { TWITTER_CLIENT_ID, TWITTER_CALLBACK_URL, TWITTER_BASIC_AUTHORIZATION_TOKEN, TWITTER_APP_BEARER_TOKEN } =
  getConfig();

export const twitterGenerateLoginUrlService = async () => {
  return (
    `${constants.twitter.authorizeUrl}?response_type=code` +
    `&client_id=${TWITTER_CLIENT_ID}&redirect_uri=${TWITTER_CALLBACK_URL}` +
    `&scope=${constants.twitter.scope}&state=state&code_challenge=challenge&code_challenge_method=plain`
  );
};

export const twitterGetOauthTokenAndUserService = async (code: string, wallet: string) => {
  const params = new URLSearchParams({
    code,
    grant_type: 'authorization_code',
    client_id: TWITTER_CLIENT_ID,
    redirect_uri: TWITTER_CALLBACK_URL,
    code_verifier: 'challenge',
  });

  const headers = {
    'Content-Type': 'application/x-www-form-urlencoded',
    Authorization: `Basic ${TWITTER_BASIC_AUTHORIZATION_TOKEN}`,
  };

  const { data } = await axios
    .post(constants.twitter.getTokenUrl, params.toString(), { headers })
    .catch((error: AxiosError) => {
      log.error(error.response?.data, 'Error twitter api get auth token');
      throw new Error('Error twitter api get auth token');
    });

  const user = await getUserInfo(data.access_token);
  await twitterSaveOrUpdateToken(generateTwitterObject({ ...data, twitterId: user.id }), wallet);
  return user;
};

export const twitterRefreshTokenService = async (
  twitterToken: TwitterToken,
  wallet: string,
): Promise<TwitterTokenObject> => {
  const params = new URLSearchParams({
    refresh_token: twitterToken.refreshToken,
    grant_type: 'refresh_token',
    client_id: TWITTER_CLIENT_ID,
  });

  const headers = {
    'Content-Type': 'application/x-www-form-urlencoded',
    Authorization: `Basic ${TWITTER_BASIC_AUTHORIZATION_TOKEN}`,
  };

  const { data } = await axios
    .post(constants.twitter.getTokenUrl, params.toString(), { headers })
    .catch((error: AxiosError) => {
      log.error(error.response?.data, 'Error twitter api refresh auth token');
      throw new SocialAuthError();
    });

  const twitterObject = generateTwitterObject({ ...data, twitterId: twitterToken.twitterId });

  await twitterSaveOrUpdateToken(twitterObject, wallet);

  return twitterObject;
};

const generateTwitterObject = (data): TwitterTokenObject => {
  return {
    twitterId: data.twitterId,
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiredIn: Math.round(Date.now() / 1000) - 10 + data.expires_in, // minus 10 second
  };
};

export const twitterGetFollowingService = async (
  wallet: string,
): Promise<
  Array<{
    id: string;
    name: string;
    username: string;
  }>
> => {
  const { bearer, twitterId } = await twitterGetTokenObject(wallet);
  const { data } = await axios
    .get(constants.twitter.getApiUserUrl + twitterId + '/following', {
      headers: {
        Authorization: bearer,
      },
    })
    .catch((error: AxiosError) => {
      log.error(error.response?.data, 'Error twitter api get following');
      throw new Error('Error twitter api get following');
    });
  return data.data || [];
};

export const twitterGetMentionsService = async (
  wallet: string,
  accountId: string,
): Promise<
  Array<{
    id: string;
    text: string;
    author_id: string;
  }>
> => {
  const { bearer } = await twitterGetTokenObject(wallet);
  const { data } = await axios
    .get(constants.twitter.getApiUserUrl + accountId + '/mentions?expansions=author_id', {
      headers: {
        Authorization: bearer,
      },
    })
    .catch((error: AxiosError) => {
      log.error(error.response?.data, 'Error twitter api get mentions');
      throw new Error('Error twitter api get mentions');
    });
  return data.data || [];
};

export const twitterGetReTweetsService = async (
  wallet: string,
  tweetId: string,
): Promise<
  Array<{
    id: string;
  }>
> => {
  const { bearer } = await twitterGetTokenObject(wallet);

  const responseResult = await Promise.all([
    axios.get(constants.twitter.getApiTweetUrl + tweetId + '/retweeted_by', {
      headers: {
        Authorization: bearer,
      },
    }),
    axios.get(constants.twitter.getApiTweetUrl + tweetId + '/quote_tweets?tweet.fields=author_id', {
      headers: {
        Authorization: bearer,
      },
    }),
  ]).catch((error: AxiosError) => {
    log.error(error.response?.data, 'Error twitter api get retweeted_by');
    throw new Error('Error twitter api get retweeted_by');
  });

  const result: any = [];
  if (responseResult[0].data.data)
    responseResult[0].data.data.forEach((element) => {
      result.push(element);
    });
  if (responseResult[1].data.data)
    responseResult[1].data.data.forEach((element) => {
      result.push({ id: element.author_id });
    });

  return result;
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
  if (!twitterToken) throw new Error(`'twitterToken doen't exist with this wallet`);

  if (isTwitterTokenValid(twitterToken))
    return {
      bearer: `Bearer ${twitterToken.accessToken}`,
      twitterId: twitterToken.twitterId,
    };

  const refreshedToken = await twitterRefreshTokenService(twitterToken, wallet);
  return {
    bearer: `Bearer ${refreshedToken.accessToken}`,
    twitterId: twitterToken.twitterId,
  };
};

const isTwitterTokenValid = (twitterTokenObject: TwitterTokenObject) => {
  return Math.round(Date.now() / 1000) < new Date(twitterTokenObject.expiredIn).getTime();
};

const twitterSaveOrUpdateToken = async (tokenObject: TwitterTokenObject, wallet: string) => {
  let twitterToken = await twitterGetToken(wallet);

  if (!twitterToken) {
    const investor = await getInvestor(wallet);
    if (!investor) throw new Error(`investor with wallet doesn't exist`);
    twitterToken = new TwitterToken();
    twitterToken.investor = investor;
  }

  twitterToken.twitterId = tokenObject.twitterId;
  twitterToken.accessToken = tokenObject.accessToken;
  twitterToken.refreshToken = tokenObject.refreshToken;
  twitterToken.expiredIn = tokenObject.expiredIn;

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

const getUserInfo = async (token: string) => {
  const { data } = await axios
    .get(constants.twitter.getApiUserUrl + 'me', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
    .catch((error: AxiosError) => {
      log.error(error.response?.data, 'Error twitter api get userInfo');
      throw new Error('Error twitter api get userInfo');
    });
  return data.data;
};
