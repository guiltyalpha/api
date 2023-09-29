import { URLSearchParams } from 'url';
import axios from 'axios';
import { getConfig } from '../../config';
import { logger } from '../logger';
import { constants } from '../../config/constants';
import { discordDisconnectUserService, refreshDiscordAccessToken } from '../discord';
import { discordTokenModel } from '../../../db/models';

const { DISCORD_CLIENT_ID, DISCORD_CLIENT_SECRET } = getConfig();

const log = logger(__filename);

interface DiscordGuilds {
  id: string;
  name: string;
}

interface DiscordInviteMetaInfo {
  type: number;
  code: string;
  inviter: {
    id: string;
    username: string;
    avatar: string;
    discriminator: string;
    public_flags: number;
    flags: number;
    banner: null;
    accent_color: null;
    global_name: string;
    avatar_decoration: null;
    banner_color: null;
  };
  expires_at: string;
  guild: {
    id: string;
    name: string;
    splash: null;
    banner: null;
    description: null;
    icon: null;
    features: [];
    verification_level: number;
    vanity_url_code: null;
    nsfw_level: number;
    nsfw: false;
    premium_subscription_count: number;
  };
  guild_id: string;
  channel: {
    id: string;
    type: number;
    name: string;
  };
}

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

  async fetchGuilds(investorId: number, token?: string): Promise<DiscordGuilds[]> {
    try {
      const bearer = await discordTokenModel.getBearerToken(investorId);

      const { data } = await axios.get(constants.discord.getApiUrl + 'users/@me/guilds', {
        headers: {
          Authorization: token ? `Bearer ${token}` : bearer,
        },
      });

      return data;
    } catch (error) {
      log.error(error.response?.data, 'Error discord api get guilds');
      if (error.response?.status === 401 && !token) {
        const { accessToken } = await refreshDiscordAccessToken(investorId);
        return this.fetchGuilds(investorId, accessToken);
      }

      throw new Error('Error discord api get guilds');
    }
  }

  async getMetaInfoByInviteLink(inviteId: string, investorId): Promise<DiscordInviteMetaInfo> {
    try {
      const bearer = await discordTokenModel.getBearerToken(investorId);

      console.log('constants.discord.getApiUrl' + `invite/${inviteId}`);
      const { data } = await axios.get(constants.discord.getApiUrl + `invite/${inviteId}`, {
        headers: {
          Authorization: bearer,
        },
      });
      return data;
    } catch (error) {
      console.log('error');
      throw new Error(error);
    }
  }

  async _getMetaInfoByInviteLink(inviteId: string): Promise<DiscordInviteMetaInfo> {
    try {
      const { data } = await axios.get(constants.discord.getApiUrl + `invite/${inviteId}`);
      return data;
    } catch (error) {
      console.log('error');
      throw new Error(error);
    }
  }
}

export const discordApiService = new DiscordApiService();
