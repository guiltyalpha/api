import { getRepository } from 'typeorm';
import { Investor } from '../entity';

interface CreateInvestorData {
  username: string;
}

export class InvestorModel {
  getByWallet(wallet: string) {
    return getRepository(Investor).findOne({ where: { wallet: wallet.toLowerCase() } });
  }
  getByInvestorId(investorId: number | undefined) {
    if (!investorId) return undefined;
    return getRepository(Investor).findOne(investorId);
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
      .leftJoinAndSelect('referralInfo.referrals', 'referrals')
      .leftJoinAndSelect('referralInfo.referrer', 'referrer')
      .leftJoinAndSelect('referralInfo.referralInfoHistory', 'referralInfoHistory')
      .where(`investor.id = ${investorId}`)
      .getOneOrFail();
  }

  getInvestorMetaInfo(investorId: number) {
    return getRepository(Investor)
      .createQueryBuilder('investor')
      .leftJoinAndSelect('investor.questProgresses', 'questProgresses')
      .leftJoinAndSelect('questProgresses.questCompletedTasks', 'questCompletedTasks')
      .leftJoinAndSelect('questProgresses.questCompletedFulfilledTasks', 'questCompletedFulfilledTasks')
      .leftJoinAndSelect('questProgresses.questCompletedTwitterUnlimitedTasks', 'questCompletedTwitterUnlimitedTasks')
      .leftJoinAndSelect('questProgresses.questCompletedOnChainTasks', 'questCompletedOnChainTasks')
      .leftJoinAndSelect('questProgresses.loyaltyProject', 'progressLoyaltyProject')
      .leftJoinAndSelect('progressLoyaltyProject.loyaltyTasks', 'loyaltyTasks')
      .leftJoinAndSelect('investor.tokensStorage', 'tokensStorage')
      .leftJoinAndSelect('investor.twoFactorAuth', 'twoFactorAuth')
      .leftJoinAndSelect('tokensStorage.tokensStorageHistory', 'tokensStorageHistory')
      .leftJoinAndSelect('tokensStorageHistory.loyaltyProject', 'loyaltyProject')
      .leftJoinAndSelect('investor.referralInfo', 'referralInfo')
      .leftJoinAndSelect('referralInfo.referrals', 'referrals')
      .leftJoinAndSelect('referralInfo.referrer', 'referrer')
      .leftJoinAndSelect('referralInfo.referralInfoHistory', 'referralInfoHistory')
      .where(`investor.id = ${investorId}`)
      .getOneOrFail();
  }

  getInvestorReferralInfo(investorId: number) {
    return getRepository(Investor)
      .createQueryBuilder('investor')
      .leftJoinAndSelect('investor.referralInfo', 'referralInfo')
      .leftJoinAndSelect('referralInfo.referrals', 'referrals')
      .leftJoinAndSelect('referralInfo.referrer', 'referrer')
      .leftJoinAndSelect('referralInfo.referralInfoHistory', 'referralInfoHistory')
      .where(`investor.id = ${investorId}`)
      .getOneOrFail();
  }

  getInvestorProfileInfo(investorId: number) {
    return getRepository(Investor)
      .createQueryBuilder('investor')
      .leftJoinAndSelect('investor.twitterTokens', 'twitterTokens')
      .leftJoinAndSelect('investor.discordTokens', 'discordTokens')
      .leftJoinAndSelect('investor.telegramUser', 'telegramUser')
      .leftJoinAndSelect('investor.emailUser', 'emailUser')
      .leftJoinAndSelect('investor.questProgresses', 'questProgresses')
      .leftJoinAndSelect('questProgresses.questCompletedTasks', 'questCompletedTasks')
      .leftJoinAndSelect('questProgresses.questCompletedFulfilledTasks', 'questCompletedFulfilledTasks')
      .leftJoinAndSelect('questProgresses.questCompletedTwitterUnlimitedTasks', 'questCompletedTwitterUnlimitedTasks')
      .leftJoinAndSelect('questProgresses.questCompletedOnChainTasks', 'questCompletedOnChainTasks')
      .leftJoinAndSelect('questProgresses.loyaltyProject', 'progressLoyaltyProject')
      .leftJoinAndSelect('progressLoyaltyProject.loyaltyTasks', 'loyaltyTasks')
      .leftJoinAndSelect('investor.tokensStorage', 'tokensStorage')
      .leftJoinAndSelect('tokensStorage.tokensStorageHistory', 'tokensStorageHistory')
      .leftJoinAndSelect('tokensStorageHistory.loyaltyProject', 'loyaltyProject')
      .leftJoinAndSelect('investor.referralInfo', 'referralInfo')
      .leftJoinAndSelect('referralInfo.referrals', 'referrals')
      .leftJoinAndSelect('referralInfo.referrer', 'referrer')
      .leftJoinAndSelect('referralInfo.referralInfoHistory', 'referralInfoHistory')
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
