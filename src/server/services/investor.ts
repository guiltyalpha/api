import { getRepository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';

import { Investor } from '../../db/entity/Investor';
import { createReferalInfo } from './referral';

export const getInvestor = async (wallet: Investor['wallet']) => {
  return getRepository(Investor).findOne({ where: { wallet: wallet.toLowerCase() } });
};

export const getInvestorOrCreate = async (wallet: Investor['wallet']) => {
  const investor = await getInvestor(wallet);

  if (investor) return investor;

  return createInvestor(wallet);
};

export const createInvestor = async (wallet: Investor['wallet']) => {
  const savedInvestor = new Investor();
  savedInvestor.wallet = wallet.toLowerCase();
  savedInvestor.nonce = generateNonce();
  const investor = await getRepository(Investor).save(savedInvestor);
  createReferalInfo(investor.id);
  return investor;
};

export const updateInvestorsNonce = (investor: Investor) => {
  investor.nonce = generateNonce();
  return getRepository(Investor).save(investor);
};

const generateNonce = () => uuidv4();
