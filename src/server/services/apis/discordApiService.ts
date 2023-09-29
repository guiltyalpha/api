import { URLSearchParams } from 'url';
import axios from 'axios';

import { constants } from '../../config/constants';
import { Logger } from '../logger';
import { getConfig } from '../../config';
import { discordTokenModel } from '../../../db/models';
import { discordDisconnectUserService, refreshDiscordAccessToken } from '../socialAuth/discord';
import { BadRequestError, BadRequestErrorKeys } from '../../errors';
import { NotFoundError, NotFoundErrorKeys } from '../../errors/NotFoundError';

const { DISCORD_LOGIN_URL, DISCORD_CLIENT_ID, DISCORD_CLIENT_SECRET, DISCORD_REDIRECT_URI, DISCORD_SCOPE } =
  getConfig();

const log = new Logger();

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
  async fetchUserInfo(token: string, investorId?: number) {
    try {
      const { data } = await axios.get(constants.discord.getApiUrl + 'users/@me', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return data;
    } catch (error) {
      log.error(`Error discord api get userInfo ${error.response?.data}`);
      if (error.response?.status === 401 && investorId) {
        const { accessToken } = await refreshDiscordAccessToken(investorId);
        return this.fetchUserInfo(accessToken);
      }

      throw new NotFoundError(NotFoundErrorKeys.NotFound, 'Error discord api get userInfo');
    }
  }

  getAuthUrl() {
    return {
      authorizationUrl: DISCORD_LOGIN_URL,
    };
  }

  async fetchAccessTokenAndUser(code: string) {
    const params = new URLSearchParams({
      client_id: DISCORD_CLIENT_ID,
      client_secret: DISCORD_CLIENT_SECRET,
      code,
      grant_type: constants.discord.grandType,
      redirect_uri: DISCORD_REDIRECT_URI,
      scope: DISCORD_SCOPE,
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
      log.error(`Error discord api get oauth token ${error.response?.data}`);
      throw new NotFoundError(NotFoundErrorKeys.NotFound, 'Error discord api get oauth token');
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
      log.error(`Error discord api get oauth token ${error.response?.data}`);
      throw new BadRequestError(BadRequestErrorKeys.DiscordRefreshToken);
    }
  }

  async fetchGuilds(investorId: number, token?: string): Promise<DiscordGuilds[]> {
    try {
      log.warn(`pultik fetchGuilds started for ${investorId} and ${token}`)
      const bearer = await discordTokenModel.getBearerToken(investorId);
      log.warn(`pultik fetchGuilds bearer ${bearer} for ${investorId}`)

      const { data } = await axios.get(constants.discord.getApiUrl + 'users/@me/guilds', {
        headers: {
          Authorization: token ? `Bearer ${token}` : bearer,
        },
      });

      log.warn(`pultik fetchGuilds data ${data.toString()} for ${investorId}`)

      return data;
    } catch (error) {
      // if (error.response?.status === 401 && !token) {
      //   const { accessToken } = await refreshDiscordAccessToken(investorId);
      //   return this.fetchGuilds(investorId, accessToken);
      // }
      log.error(`Error discord api get guilds ${error.response?.data}`);
      throw new NotFoundError(NotFoundErrorKeys.NotFound, 'Error discord api get guilds');
    }
  }

  async fetchGuildRoles(investorId: number, guildId: string, token?: string): Promise<string[]> {
    try {
      const bearer = await discordTokenModel.getBearerToken(investorId);
      const { data } = await axios.get(constants.discord.getApiUrl + `users/@me/guilds/${guildId}/member`, {
        headers: {
          Authorization: token ? `Bearer ${token}` : bearer,
        },
      });
      return data.roles;
    } catch (error) {
      // if (error.response?.status === 401 && !token) {
      //   const { accessToken } = await refreshDiscordAccessToken(investorId);
      //   return this.fetchGuildRoles(investorId, guildId, accessToken);
      // }
      log.error(`Error discord api get guild member info ${error.response?.data}`);
      throw new NotFoundError(NotFoundErrorKeys.NotFound, 'Error discord api get guild member info');
    }
  }

  async getMetaInfoByInviteLink(inviteId: string): Promise<DiscordInviteMetaInfo> {
    try {
      log.warn(`pultik inside getMetaInfoByInviteLink`);
      const { data } = await axios.get(constants.discord.getApiUrl + `invite/${inviteId}`);
      log.warn(`pultik getMetaInfoByInviteLink: ${data}`);
      return data;
    } catch (error) {
      log.error(`pultik error in getMetaInfoByInviteLink: ${error}`);
      throw new Error(error);
    }
  }
}

export const discordApiService = new DiscordApiService();
