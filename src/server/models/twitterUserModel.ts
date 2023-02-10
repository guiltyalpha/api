import { getRepository } from 'typeorm';

import { TwitterUser } from '../../db/entity';

interface CreateTwitterUser {
  twitterId: string;
  twitterUsername: string;
  investorId: number;
}

class TwitterUserModel {
  getByTwitterId(twitterId: string) {
    return getRepository(TwitterUser).findOne({
      where: { twitterId },
      relations: ['investor', 'investor.twoFactorAuth'],
    });
  }

  create(createTwitterUserData: CreateTwitterUser) {
    const twitterUser = getRepository(TwitterUser).create(createTwitterUserData);
    return getRepository(TwitterUser).save(twitterUser);
  }
}
export const twitterUserModel = new TwitterUserModel();
