import { URLSearchParams } from 'url';
import axios from 'axios';

import { constants } from '../../constants';
import { logger } from '../logger';
import { getConfig } from '../../config';
import { SocialAuthError } from '../../errors';

const { DISCORD_LOGIN_URL, DISCORD_CLIENT_ID, DISCORD_CLIENT_SECRET, DISCORD_REDIRECT_URI, DISCORD_SCOPE } =
  getConfig();

const log = logger(__filename);

interface DiscordGuilds {
  id: string;
  name: string;
}

class DiscordApiService {
  async fetchRefreshToken(refreshToken: string) {
    const params = new URLSearchParams({
      refresh_token: refreshToken,
      client_id: DISCORD_CLIENT_ID,
      client_secret: DISCORD_CLIENT_SECRET,
      grant_type: 'refresh_token',
    });

    const headers = {
      'Content-Type': 'application/x-www-form-urlencoded',
    };

    try {
      const { data } = await axios.post(constants.discord.oauthTokenUrl, params.toString(), { headers });
      return {
        accessToken: data.access_token,
        refreshToken: data.refresh_token,
        expiredIn: Math.round(Date.now() / 1000) - 10 + data.expires_in, // minus 10 second
      };
    } catch (error) {
      log.error(error.response?.data, 'Error discord api refresh auth token');
      throw new SocialAuthError();
    }
  }
}

export const discordApiService = new DiscordApiService();
