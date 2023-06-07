import { getRepository } from 'typeorm';
import { Investor } from '../entity';
import { walletUserModel } from './walletUserModel';

interface CreateInvestorData {
  username: string;
}

export class InvestorModel {
  getByWallet(wallet: string) {
    return getRepository(Investor).findOne({
      where: { walletUser: { address: wallet.toLowerCase() } },
      relations: ['walletUser'],
    });
  }
  getByInvestorId(investorId: number | undefined) {
    if (!investorId) return undefined;
    return getRepository(Investor).findOne(investorId, { relations: ['walletUser'] });
  }

  getByInvestorIdOrFail(investorId: number) {
    return getRepository(Investor).findOneOrFail(investorId, { relations: ['walletUser'] });
  }
  getByInvestorIdOrFailWithRelations(investorId: number, relations: string[]) {
    return getRepository(Investor).findOneOrFail({
      where: {
        id: investorId,
      },
      relations,
    });
  }

  getInvestorAnalyticsInfo(investorId: number) {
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
      .leftJoinAndSelect('investor.walletUser', 'walletUser')
      .leftJoinAndSelect('tokensStorage.tokensStorageHistory', 'tokensStorageHistory')
      .leftJoinAndSelect('tokensStorageHistory.loyaltyProject', 'loyaltyProject')
      .where(`investor.id = ${investorId}`)
      .getOneOrFail();
  }
  getInvestorProfileInfo(investorId: number) {
    return getRepository(Investor)
      .createQueryBuilder('investor')
      .leftJoinAndSelect('investor.twitterTokens', 'twitterTokens')
      .leftJoinAndSelect('investor.discordTokens', 'discordTokens')
      .leftJoinAndSelect('investor.telegramUser', 'telegramUser')
      .leftJoinAndSelect('investor.tokensStorage', 'tokensStorage')
      .leftJoinAndSelect('investor.walletUser', 'walletUser')
      .leftJoinAndSelect('tokensStorage.tokensStorageHistory', 'tokensStorageHistory')
      .leftJoinAndSelect('tokensStorageHistory.loyaltyProject', 'loyaltyProject')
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

  async update(investor: Investor & { wallet?: string | null }) {
    if (investor.wallet) {
      await walletUserModel.createOrUpdate({ investorId: investor.id, address: investor.wallet });
    } else {
      await walletUserModel.deleteByInvestorId(investor.id);
    }

    return getRepository(Investor).save(investor);
  }

  async getByWalletOrCreate(wallet: string) {
    const investor = await this.getByWallet(wallet.toLocaleLowerCase());
    if (investor) return investor;

    const newInvestor = await getRepository(Investor).save({});

    await walletUserModel.createOrUpdate({ investorId: newInvestor.id, address: wallet, isAuth: false });

    return newInvestor;
  }

  delete(investor: Investor) {
    return getRepository(Investor).remove(investor);
  }
}

export const investorModel = new InvestorModel();
