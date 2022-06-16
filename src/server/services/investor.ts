import { getRepository } from 'typeorm';
import { Investor } from '../../db/entity/Investor';

export const getInvestor = async (wallet: Investor['wallet']) => {
  const investor = await getRepository(Investor).findOne({ where: { wallet: wallet.toLowerCase() } });

  if (investor) return investor;

  return createInvestor(wallet);
};

export const createInvestor = (wallet: Investor['wallet']) => {
  const savedInvestor = new Investor();
  savedInvestor.wallet = wallet.toLowerCase();
  return getRepository(Investor).save(savedInvestor);
};
