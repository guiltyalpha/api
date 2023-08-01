import { URLSearchParams } from 'url';
import axios from 'axios';
import { getConfig } from '../../config';
import { logger } from '../logger';
import { constants } from '../../config/constants';
import { discordDisconnectUserService } from '../discord';

const { DISCORD_CLIENT_ID, DISCORD_CLIENT_SECRET } = getConfig();

const log = logger(__filename);

class DiscordApiService {
  async fetchUserInfo(token: string) {
    try {
      const { data } = await axios.get(constants.discord.getApiUrl + 'users/@me', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return data;
    } catch (error) {
      log.error(error.response?.data, 'Error discord api get userInfo');

      throw new Error('Error discord api get userInfo');
    }
  }

  async refreshAccessTokenAndUser(refreshToken: string, investorId: number) {
    const params = new URLSearchParams({
      client_id: DISCORD_CLIENT_ID,
      client_secret: DISCORD_CLIENT_SECRET,
      refresh_token: refreshToken,
      grant_type: constants.discord.refreshGrantType,
    });

    try {
      const { data } = await axios.post(constants.discord.oauthTokenUrl, params.toString(), {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      });

      const user = await this.fetchUserInfo(data.access_token);
      return {
        discordId: user.id,
        discordUsername: user.username,
        accessToken: data.access_token,
        refreshToken: data.refresh_token,
        expiredIn: Math.round(Date.now() / 1000) - 10 + data.expires_in, // minus 10 second
      };
    } catch (error) {
      await discordDisconnectUserService(investorId);
      log.error(error.response?.data, 'Error discord api get oauth token');
      throw new Error('Error discord api get oauth token');
    }
  }
}

export const discordApiService = new DiscordApiService();
