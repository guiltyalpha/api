import { getRepository } from 'typeorm';

import { Investor } from '../../db/entity';

export const getInvestor = async (wallet: string) => {
  return getRepository(Investor).findOne({ where: { wallet: wallet.toLowerCase() } });
};

class InvestorService {
  getByWallet(wallet: string) {
    return getRepository(Investor).findOne({ where: { wallet: wallet.toLowerCase() } });
  }
  getByInvestorIdOrFail(investorId: number) {
    return getRepository(Investor).findOneOrFail(investorId);
  }

  getByInvestorForResponse(investorId: number) {
    return getRepository(Investor).findOneOrFail({
      where: {
        id: investorId,
      },
      relations: ['twitterTokens', 'discordTokens', 'telegramUser'],
    });
  }

  create() {
    return getRepository(Investor).save({});
  }

  update(investor: Investor) {
    return getRepository(Investor).save(investor);
  }

  async getByWalletOrCreate(wallet: string) {
    const investor = await this.getByWallet(wallet.toLocaleLowerCase());
    if (investor) return investor;

    return getRepository(Investor).save({ wallet });
  }
}

export const investorService = new InvestorService();
