import { URLSearchParams } from 'url';
import axios from 'axios';

import { getConfig } from '../../config';
import { constants } from '../../config/constants';
import { TwitterLoginDto, TwitterOauthDto } from '../../types/dto/auth/twitter';
import { TwitterTokenObject } from '../../types/interfaces/twitter';
import { getRepository } from 'typeorm';
import { TwitterToken } from '../../../db/entity';
import { getInvestor } from '../investor';

const { TWITTER_CLIENT_ID, TWITTER_CALLBACK_URL, TWITTER_BASIC_AUTHORIZATION_TOKEN } = getConfig();

export const twitterLoginService = async (): Promise<TwitterLoginDto> => {
  const authorizationUrl =
    `${constants.twitter.authorizeUrl}?response_type=code` +
    `&client_id=${TWITTER_CLIENT_ID}&redirect_uri=${TWITTER_CALLBACK_URL}` +
    `&scope=${constants.twitter.scope}&state=state&code_challenge=challenge&code_challenge_method=plain`;

  return {
    authorizationUrl,
  };
};

export const twitterOauthService = async (twitterOauthDto: TwitterOauthDto, wallet: string) => {
  const params = new URLSearchParams({
    code: twitterOauthDto.code,
    grant_type: 'authorization_code',
    client_id: TWITTER_CLIENT_ID,
    redirect_uri: TWITTER_CALLBACK_URL,
    code_verifier: 'challenge',
  });

  const headers = {
    'Content-Type': 'application/x-www-form-urlencoded',
    Authorization: `Basic ${TWITTER_BASIC_AUTHORIZATION_TOKEN}`,
  };

  const { data } = await axios.post(constants.twitter.getTokenUrl, params.toString(), { headers });

  const user = await getUserInfo(data.access_token);

  await twitterSaveOrUpdateToken(generateTwiterObject(data), wallet);

  return user;
};

export const twitterRefreshTokenService = async (refreshToken: string, wallet: string): Promise<TwitterTokenObject> => {
  const params = new URLSearchParams({
    refresh_token: refreshToken,
    grant_type: 'refresh_token',
    client_id: TWITTER_CLIENT_ID,
  });

  const headers = {
    'Content-Type': 'application/x-www-form-urlencoded',
    Authorization: `Basic ${TWITTER_BASIC_AUTHORIZATION_TOKEN}`,
  };

  const { data } = await axios.post(constants.twitter.getTokenUrl, params.toString(), { headers });

  const twitterObject = generateTwiterObject(data);

  await twitterSaveOrUpdateToken(twitterObject, wallet);

  return twitterObject;
};

const generateTwiterObject = (data): TwitterTokenObject => {
  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiredIn: Math.round(Date.now() / 1000) - 10 + data.expires_in, // minus 10 second
  };
};

export const twitterGetFollowingService = async (
  wallet: string,
  accountId: string,
): Promise<
  Array<{
    id: string;
    name: string;
    username: string;
  }>
> => {
  const bearerToken = await twitterGetBearerToken(wallet);
  const { data } = await axios.get(`https://api.twitter.com/2/users/${accountId}/following`, {
    headers: {
      Authorization: bearerToken,
    },
  });
  return data.data;
};

const twitterGetBearerToken = async (wallet: string) => {
  const twitterToken = await twitterGetToken(wallet);
  if (!twitterToken) throw new Error(`'twitterToken doen't exist with this wallet`);

  if (isTwitterTokenValid(twitterToken)) return `Bearer ${twitterToken.accessToken}`;

  const refreshedToken = await twitterRefreshTokenService(twitterToken.refreshToken, wallet);
  return `Bearer ${refreshedToken.accessToken}`;
};

export const isTwitterTokenValid = (twitterTokenObject: TwitterTokenObject) => {
  return Math.round(Date.now() / 1000) < new Date(twitterTokenObject.expiredIn).getTime();
};

export const twitterSaveOrUpdateToken = async (tokenObject: TwitterTokenObject, wallet: string) => {
  let twitterToken = await twitterGetToken(wallet);

  if (!twitterToken) {
    const investor = await getInvestor(wallet);
    if (!investor) throw new Error(`investor with wallet doesn't exist`);
    twitterToken = new TwitterToken();
    twitterToken.investor = investor;
  }

  twitterToken.accessToken = tokenObject.accessToken;
  twitterToken.refreshToken = tokenObject.refreshToken;
  twitterToken.expiredIn = tokenObject.expiredIn;

  await getRepository(TwitterToken).save(twitterToken);
};

export const twitterGetToken = async (wallet: string) => {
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
  const { data } = await axios.get(constants.twitter.getUserUrl, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return data.data;
};
