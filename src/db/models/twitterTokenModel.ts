import { getRepository } from 'typeorm';
import { TwitterToken } from '../entity';

interface CreateTwitterToken {
  twitterId: string;
  twitterUsername: string;
  investorId: number;
  oauthAccessToken: string;
  oauthAccessTokenSecret: string;
}

class TwitterTokenModel {
  getAllByTwitterId(twitterId: string) {
    return getRepository(TwitterToken).find({ where: { twitterId }, relations: ['investor'] });
  }
  getByInvestorId(investorId: number) {
    return getRepository(TwitterToken).findOne({ where: { investorId } });
  }
  getByInvestorIdOrFail(investorId: number) {
    return getRepository(TwitterToken).findOneOrFail({ where: { investorId } });
  }

  create(createTwitterTokenData: CreateTwitterToken) {
    const twitterToken = getRepository(TwitterToken).create(createTwitterTokenData);
    return getRepository(TwitterToken).save(twitterToken);
  }

  update(twitterToken: TwitterToken) {
    return getRepository(TwitterToken).save(twitterToken);
  }

  delete(twitterToken: TwitterToken) {
    return getRepository(TwitterToken).remove(twitterToken);
  }

  async getCredentials(investorId: number) {
    const twitterTokenData = await this.getByInvestorIdOrFail(investorId);
    return {
      oauthAccessToken: twitterTokenData.oauthAccessToken,
      oauthAccessTokenSecret: twitterTokenData.oauthAccessTokenSecret,
      twitterId: twitterTokenData.twitterId,
    };
  }

  getByTwitterId(twitterId: string) {
    return getRepository(TwitterToken).findOne({
      where: { twitterId },
      relations: ['investor', 'investor.twoFactorAuth'],
    });
  }
}
export const twitterTokenModel = new TwitterTokenModel();
