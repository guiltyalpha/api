import { getRepository } from 'typeorm';

import { User } from '../entity';

export const getInvestor = async (wallet: string) => {
  return getRepository(User).findOne({ where: { wallet: wallet.toLowerCase() } });
};

interface CreateInvestorData {
  username: string;
}

class InvestorModel {
  getByWallet(wallet: string) {
    return getRepository(User).findOne({ where: { wallet: wallet.toLowerCase() } });
  }
  getByInvestorId(investorId: number | undefined) {
    if (!investorId) return undefined;
    return getRepository(User).findOne(investorId);
  }

  getByInvestorIdOrFail(investorId: number) {
    return getRepository(User).findOneOrFail(investorId);
  }
  getByInvestorIdOrFailWithRelations(investorId: number, relations: string[]) {
    return getRepository(User).findOneOrFail({
      where: {
        id: investorId,
      },
      relations,
    });
  }

  getFullInvestor(investorId: number) {
    return getRepository(User)
      .createQueryBuilder('investor')
      .leftJoinAndSelect('investor.twitterTokens', 'twitterTokens')
      .leftJoinAndSelect('investor.discordTokens', 'discordTokens')
      .leftJoinAndSelect('investor.telegramUser', 'telegramUser')
      .leftJoinAndSelect('investor.emailUser', 'emailUser')
      .leftJoinAndSelect('investor.questProgresses', 'questProgresses')
      .leftJoinAndSelect('questProgresses.questCompletedTasks', 'questCompletedTasks')
      .leftJoinAndSelect('questProgresses.questCompletedFulfilledTasks', 'questCompletedFulfilledTasks')
      .leftJoinAndSelect('questProgresses.questCompletedTwitterUnlimitedTasks', 'questCompletedTwitterUnlimitedTasks')
      .leftJoinAndSelect('questProgresses.loyaltyProject', 'progressLoyaltyProject')
      .leftJoinAndSelect('progressLoyaltyProject.loyaltyTasks', 'loyaltyTasks')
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
    return getRepository(User).findOne({ where: { username } });
  }

  async create(createInvestorData: CreateInvestorData) {
    const investor = getRepository(User).create(createInvestorData);
    return getRepository(User).save(investor);
  }

  update(investor: User) {
    return getRepository(User).save(investor);
  }

  async getByWalletOrCreate(wallet: string) {
    const investor = await this.getByWallet(wallet.toLocaleLowerCase());
    if (investor) return investor;

    return getRepository(User).save({ wallet });
  }

  delete(investor: User) {
    return getRepository(User).remove(investor);
  }
}

export const investorModel = new InvestorModel();
