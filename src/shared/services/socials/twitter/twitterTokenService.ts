import { getRepository } from 'typeorm';
import { TwitterToken } from '../../../../db/entity';

interface CreateTwitterToken {
  twitterId: string;
  twitterUsername: string;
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

  async transferByOldInvestorId(oldInvestorId: number, newInvestorId: number) {
    const oldToken = await this.getByInvestorId(oldInvestorId);
    if (oldToken) {
      const updatedToken = { ...oldToken, investorId: newInvestorId };
      await this.update(updatedToken);
    }
  }

  async isAccountUsed(twitterId: string) {
    const token = await this.getByTwitterId(twitterId);
    return !!token;
  }
}
export const twitterTokenService = new TwitterTokenService();
