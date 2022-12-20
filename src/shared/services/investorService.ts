import { getRepository } from 'typeorm';
import { adjectives, animals, colors, NumberDictionary, starWars, uniqueNamesGenerator } from 'unique-names-generator';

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

  async create() {
    const randomUserName = await this.generateUniqueRandomUsername();
    return getRepository(Investor).save({ username: randomUserName });
  }

  update(investor: Investor) {
    return getRepository(Investor).save(investor);
  }

  async getByWalletOrCreate(wallet: string) {
    const investor = await this.getByWallet(wallet.toLocaleLowerCase());
    if (investor) return investor;

    return getRepository(Investor).save({ wallet });
  }

  private async generateUniqueRandomUsername() {
    let isGenerated = false;
    let name: string;
    do {
      const numberDictionary = NumberDictionary.generate({ min: 1000, max: 9999 });
      name = uniqueNamesGenerator({
        dictionaries: [adjectives, starWars, numberDictionary],
        separator: '_',
      });
      const uniqueName = await this.isUsernameUnique(name);
      if (uniqueName) isGenerated = true;
    } while (!isGenerated);

    return name;
  }

  private async isUsernameUnique(username: string) {
    const record = await getRepository(Investor).findOne({ where: { username } });
    return !record;
  }
}

export const investorService = new InvestorService();
