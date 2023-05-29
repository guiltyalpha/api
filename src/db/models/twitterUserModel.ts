import { getRepository } from 'typeorm';

import { TwitterUser } from '../entity';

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

  getByInvestorId(investorId: number) {
    return getRepository(TwitterUser).findOne({ where: { investorId } });
  }

  delete(twitterUser: TwitterUser) {
    return getRepository(TwitterUser).remove(twitterUser);
  }
}
export const twitterUserModel = new TwitterUserModel();
