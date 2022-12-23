import { getRepository } from 'typeorm';

import { DiscordUser } from '../../../../db/entity';

interface CreateDiscordUser {
  investorId: number;
  discordId: string;
  discordUsername: string;
}

class DiscordUserService {
  getByDiscordId(discordId: string) {
    return getRepository(DiscordUser).findOne({ where: { discordId } });
  }

  create(createDiscordUserData: CreateDiscordUser) {
    const discordUser = getRepository(DiscordUser).create(createDiscordUserData);
    return getRepository(DiscordUser).save(discordUser);
  }
}

export const discordUserService = new DiscordUserService();
