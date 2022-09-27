import { DiscordTokenObject } from './../../interfaces';
import { URLSearchParams } from 'url';
import axios, { AxiosError } from 'axios';

import { getConfig } from '../../config';
import { constants } from '../../constants';
import { logger } from '../../logger';
import { getInvestor } from '../investor';
import { getRepository } from 'typeorm';
import { DiscordToken } from '../../../db/entity';
import { SocialAuthError } from '../../errors/SocialAuthError';

const log = logger(__filename);

const { DISCORD_LOGIN_URL, DISCORD_CLIENT_ID, DISCORD_CLIENT_SECRET, DISCORD_REDIRECT_URI, DISCORD_SCOPE } =
  getConfig();

export const discordGetGuildsService = async (
  wallet: string,
): Promise<
  Array<{
    id: string;
    name: string;
  }>
> => {
  const { bearer } = await discordGetTokenObject(wallet);

  const { data } = await axios
    .get(constants.discord.getApiUrl + 'users/@me/guilds', {
      headers: {
        Authorization: bearer,
      },
    })
    .catch((error: AxiosError) => {
      log.error(error.response?.data, 'Error discord api get guilds');
      throw new Error('Error discord api get guilds');
    });
  return data;
};
export const discordGetGuildMemberService = async (wallet: string, guildId: string): Promise<Array<string>> => {
  const { bearer } = await discordGetTokenObject(wallet);

  const { data } = await axios
    .get(constants.discord.getApiUrl + `users/@me/guilds/${guildId}/member`, {
      headers: {
        Authorization: bearer,
      },
    })
    .catch((error: AxiosError) => {
      log.error(error.response?.data, 'Error discord api get guild member info');
      throw new Error('Error discord api get guild member info');
    });
  return data.roles;
};

export const discordGetloginUrlService = () => {
  return DISCORD_LOGIN_URL;
};

export const discordGetAccessTokenAndUserService = async (code: string, wallet: string) => {
  const params = new URLSearchParams({
    client_id: DISCORD_CLIENT_ID,
    client_secret: DISCORD_CLIENT_SECRET,
    code,
    grant_type: constants.discord.grandType,
    redirect_uri: DISCORD_REDIRECT_URI,
    scope: DISCORD_SCOPE,
  });

  const { data } = await axios
    .post(constants.discord.oauthTokenUrl, params.toString(), {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    })
    .catch((error: AxiosError) => {
      log.error(error.response?.data, 'Error discord api get oauth token');
      throw new Error('Error discord api get oauth token');
    });

  const user = await getUserInfo(data.access_token);
  await discordSaveOrUpdateToken(generateDiscordObject({ ...data, discordId: user.id }), wallet);

  return {
    id: user.id,
    username: user.username,
  };
};

export const discordRefreshTokenService = async (
  discordToken: DiscordToken,
  wallet: string,
): Promise<DiscordTokenObject> => {
  const params = new URLSearchParams({
    refresh_token: discordToken.refreshToken,
    client_id: DISCORD_CLIENT_ID,
    client_secret: DISCORD_CLIENT_SECRET,
    grant_type: 'refresh_token',
  });

  const headers = {
    'Content-Type': 'application/x-www-form-urlencoded',
  };

  const { data } = await axios
    .post(constants.discord.oauthTokenUrl, params.toString(), { headers })
    .catch((error: AxiosError) => {
      log.error(error.response?.data, 'Error twitter api refresh auth token');
      throw new SocialAuthError();
    });

  const discordObject = generateDiscordObject({ ...data, twitterId: discordToken.discordId });

  await discordSaveOrUpdateToken(discordObject, wallet);

  return discordObject;
};

const generateDiscordObject = (data): DiscordTokenObject => {
  return {
    discordId: data.discordId,
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiredIn: Math.round(Date.now() / 1000) - 10 + data.expires_in, // minus 10 second
  };
};

const discordSaveOrUpdateToken = async (tokenObject: DiscordTokenObject, wallet: string) => {
  let discordToken = await discordGetToken(wallet);

  if (!discordToken) {
    const investor = await getInvestor(wallet);
    if (!investor) throw new Error(`investor with wallet doesn't exist`);
    discordToken = new DiscordToken();
    discordToken.investor = investor;
  }

  discordToken.discordId = tokenObject.discordId;
  discordToken.accessToken = tokenObject.accessToken;
  discordToken.refreshToken = tokenObject.refreshToken;
  discordToken.expiredIn = tokenObject.expiredIn;

  await getRepository(DiscordToken).save(discordToken);
};

const discordGetToken = async (wallet: string) => {
  return getRepository(DiscordToken).findOne({
    relations: ['investor'],
    where: {
      investor: {
        wallet,
      },
    },
  });
};

const discordGetTokenObject = async (wallet: string) => {
  const discordToken = await discordGetToken(wallet);
  if (!discordToken) throw new Error(`'discordToken doen't exist with this wallet`);

  if (isDiscordTokenValid(discordToken))
    return {
      bearer: `Bearer ${discordToken.accessToken}`,
      // discordId: discordToken.discordId,
    };

  const refreshedToken = await discordRefreshTokenService(discordToken, wallet);
  return {
    bearer: `Bearer ${refreshedToken.accessToken}`,
    // discordId: discordToken.discordId,
  };
};

const isDiscordTokenValid = (discordTokenObject: DiscordTokenObject) => {
  return Math.round(Date.now() / 1000) < new Date(discordTokenObject.expiredIn).getTime();
};

const getUserInfo = async (token: string) => {
  const { data } = await axios
    .get(constants.discord.getApiUrl + 'users/@me', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
    .catch((error: AxiosError) => {
      log.error(error.response?.data, 'Error discord api get userInfo');
      throw new Error('Error twitter api get userInfo');
    });
  return data;
};
