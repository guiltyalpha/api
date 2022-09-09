import { URLSearchParams } from 'url';
import axios from 'axios';

import { getConfig } from '../../../config';
import { constants } from '../../../config/constants';
import { DiscordOauthDto } from '../../../types/dto/auth/discord';

const { DISCORD_LOGIN_URL, DISCORD_CLIENT_ID, DISCORD_CLIENT_SECRET, DISCORD_REDIRECT_URI, DISCORD_SCOPE } =
  getConfig();

export const discordLoginService = async () => {
  return {
    authorizationUrl: DISCORD_LOGIN_URL,
  };
};

export const discordOauthService = async (discordOathDto: DiscordOauthDto) => {
  const params = new URLSearchParams({
    client_id: DISCORD_CLIENT_ID,
    client_secret: DISCORD_CLIENT_SECRET,
    code: discordOathDto.code,
    grant_type: constants.discord.grandType,
    redirect_uri: DISCORD_REDIRECT_URI,
    scope: DISCORD_SCOPE,
  });

  const { data } = await axios.post(constants.discord.oauthTokenUrl, params.toString(), {
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
  });

  return {
    accessToken: data.token_type + ' ' + data.access_token, // 'Bearer asdasd'
  };
};
