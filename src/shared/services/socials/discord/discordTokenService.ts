import { getRepository } from 'typeorm';

import { DiscordToken } from '../../../../db/entity';
import { discordApiService } from './discordApiService';

interface CreateDiscordToken {
  investorId: number;
  discordId: string;
  accessToken: string;
  refreshToken: string;
  expiredIn: number;
}

class DiscordTokenService {
  getByDiscordId(discordId: string) {
    return getRepository(DiscordToken).findOne({ where: { discordId } });
  }

  getByInvestorId(investorId: number) {
    return getRepository(DiscordToken).findOne({ where: { investorId } });
  }
  getByInvestorIdOrFail(investorId: number) {
    return getRepository(DiscordToken).findOneOrFail({ where: { investorId } });
  }

  create(createDiscordTokenData: CreateDiscordToken) {
    const discordToken = getRepository(DiscordToken).create(createDiscordTokenData);
    return getRepository(DiscordToken).save(discordToken);
  }

  async getBearerToken(investorId: number) {
    const discordTokenData = await this.getByInvestorIdOrFail(investorId);
    if (this.isAccessTokenValid(discordTokenData)) return this.returnBearerToken(discordTokenData);

    const updatedDiscordTokenData = await this.refreshAccessToken(discordTokenData);
    return this.returnBearerToken(updatedDiscordTokenData);
  }

  update(discordToken: DiscordToken) {
    return getRepository(DiscordToken).save(discordToken);
  }

  async transferByOldInvestorId(oldInvestorId: number, newInvestorId: number) {
    const oldToken = await this.getByInvestorId(oldInvestorId);
    if (oldToken) {
      const updatedToken = { ...oldToken, investorId: newInvestorId };
      await this.update(updatedToken);
    }
  }

  private isAccessTokenValid(discordTokenData: DiscordToken) {
    return Math.round(Date.now() / 1000) < new Date(discordTokenData.expiredIn).getTime();
  }

  private returnBearerToken(discordTokenData: DiscordToken) {
    return `Bearer ${discordTokenData.accessToken}`;
  }

  private async refreshAccessToken(discordTokenData: DiscordToken) {
    const newOauthData = await discordApiService.fetchRefreshToken(discordTokenData.refreshToken);

    discordTokenData.accessToken = newOauthData.accessToken;
    discordTokenData.refreshToken = newOauthData.refreshToken;
    discordTokenData.expiredIn = newOauthData.expiredIn;

    return getRepository(DiscordToken).save(discordTokenData);
  }
}

export const discordTokenService = new DiscordTokenService();
