import { getRepository } from 'typeorm';
import { TwitterToken } from '../../../../db/entity';

interface CreateTwitterToken {
  twitterId: string;
  investorId: number;
  oauthAccessToken: string;
  oauthAccessTokenSecret: string;
}

class TwitterTokenService {
  getByTwitterId(twitterId: string) {
    return getRepository(TwitterToken).findOne({ where: { twitterId } });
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

  async getCredentials(investorId: number) {
    const twitterTokenData = await this.getByInvestorIdOrFail(investorId);
    return {
      oauthAccessToken: twitterTokenData.oauthAccessToken,
      oauthAccessTokenSecret: twitterTokenData.oauthAccessTokenSecret,
      twitterId: twitterTokenData.twitterId,
    };
  }
}
export const twitterTokenService = new TwitterTokenService();
