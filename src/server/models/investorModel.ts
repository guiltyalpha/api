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
