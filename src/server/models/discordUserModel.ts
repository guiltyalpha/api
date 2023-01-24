import { getRepository } from 'typeorm';

import { DiscordUser } from '../../db/entity';

interface CreateDiscordUser {
  investorId: number;
  discordId: string;
  discordUsername: string;
}

class DiscordUserModel {
  getByDiscordId(discordId: string) {
    return getRepository(DiscordUser).findOne({
      where: { discordId },
      relations: ['investor', 'investor.twoFactorAuth'],
    });
  }

  create(createDiscordUserData: CreateDiscordUser) {
    const discordUser = getRepository(DiscordUser).create(createDiscordUserData);
    return getRepository(DiscordUser).save(discordUser);
  }
}

export const discordUserModel = new DiscordUserModel();
