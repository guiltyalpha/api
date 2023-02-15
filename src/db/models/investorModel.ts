import { getRepository } from 'typeorm';

import { Investor } from '../../db/entity';

export const getInvestor = async (wallet: string) => {
  return getRepository(Investor).findOne({ where: { wallet: wallet.toLowerCase() } });
};

interface CreateInvestorData {
  username: string;
}

class InvestorModel {
  getByWallet(wallet: string) {
    return getRepository(Investor).findOne({ where: { wallet: wallet.toLowerCase() } });
  }
<<<<<<< HEAD
  getByInvestorId(investorId?: number) {
    return getRepository(Investor).findOne({
      where: { id: investorId },
      relations: ['loyaltyProjectProgresses'],
    });
=======
  getByInvestorId(investorId: number | undefined) {
    if (!investorId) return undefined;
    return getRepository(Investor).findOne(investorId);
>>>>>>> bugfix/CNLP-986-questprogress
  }

  getByInvestorIdOrFail(investorId: number) {
    return getRepository(Investor).findOneOrFail(investorId);
  }
  getByInvestorIdOrFailWithRelations(investorId: number, relations: string[]) {
    return getRepository(Investor).findOneOrFail({
      where: {
        id: investorId,
      },
      relations,
    });
  }

  getFullInvestor(investorId: number) {
    return getRepository(Investor)
      .createQueryBuilder('investor')
      .leftJoinAndSelect('investor.twitterTokens', 'twitterTokens')
      .leftJoinAndSelect('investor.discordTokens', 'discordTokens')
      .leftJoinAndSelect('investor.telegramUser', 'telegramUser')
      .leftJoinAndSelect('investor.loyaltyProjectProgresses', 'loyaltyProjectProgresses')
      .leftJoinAndSelect('investor.tokensStorage', 'tokensStorage')
      .leftJoinAndSelect('investor.twoFactorAuth', 'twoFactorAuth')
      .leftJoinAndSelect('tokensStorage.tokensStorageHistory', 'tokensStorageHistory')
      .leftJoinAndSelect('tokensStorageHistory.loyaltyProject', 'loyaltyProject')
      .leftJoinAndSelect('investor.referralInfo', 'referralInfo')
      .leftJoinAndSelect('referralInfo.referralRanksRule', 'referralRanksRule')
      .leftJoinAndSelect('referralInfo.referralInfoHistory', 'referralInfoHistory')
      .leftJoinAndSelect('referralInfo.referrals', 'referrals')
      .leftJoinAndSelect('referralInfo.referrer', 'referrer')
      .leftJoinAndSelect('referrals.referralRanksRule', 'referralsRanksRule')
      .where(`investor.id = ${investorId}`)
      .getOneOrFail();
  }

  getByUsername(username: string) {
    return getRepository(Investor).findOne({ where: { username } });
  }

  async create(createInvestorData: CreateInvestorData) {
    const investor = getRepository(Investor).create(createInvestorData);
    return getRepository(Investor).save(investor);
  }

  update(investor: Investor) {
    return getRepository(Investor).save(investor);
  }

  async getByWalletOrCreate(wallet: string) {
    const investor = await this.getByWallet(wallet.toLocaleLowerCase());
    if (investor) return investor;

    return getRepository(Investor).save({ wallet });
  }

  delete(investor: Investor) {
    return getRepository(Investor).remove(investor);
  }
}

export const investorModel = new InvestorModel();
