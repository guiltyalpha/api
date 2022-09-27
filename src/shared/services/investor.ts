import { getRepository } from 'typeorm';

import { Investor } from '../../db/entity';

export const getInvestor = async (wallet: Investor['wallet']) => {
  return getRepository(Investor).findOne({ where: { wallet: wallet.toLowerCase() } });
};
