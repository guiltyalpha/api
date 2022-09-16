import { URLSearchParams } from 'url';
import axios from 'axios';

import { getConfig } from '../../config';
import { constants } from '../../constants';

const { DISCORD_LOGIN_URL, DISCORD_CLIENT_ID, DISCORD_CLIENT_SECRET, DISCORD_REDIRECT_URI, DISCORD_SCOPE } =
  getConfig();

export const discordGetloginUrlService = async () => {
  return DISCORD_LOGIN_URL;
};

export const discordGetAccessTokenService = async (code: string) => {
  const params = new URLSearchParams({
    client_id: DISCORD_CLIENT_ID,
    client_secret: DISCORD_CLIENT_SECRET,
    code,
    grant_type: constants.discord.grandType,
    redirect_uri: DISCORD_REDIRECT_URI,
    scope: DISCORD_SCOPE,
  });

  const { data } = await axios.post(constants.discord.oauthTokenUrl, params.toString(), {
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
  });

  return data.token_type + ' ' + data.access_token; // 'Bearer asdasd'
};
