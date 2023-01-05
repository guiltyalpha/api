import { getRepository } from 'typeorm';
import { Investor, TokensStorage } from '../../db/entity';

export const updateTokensStorage = async (investorId: Investor['id'], tokenAmount: number) => {
  let tokenStorage = await getRepository(TokensStorage).findOne({
    where: { investorId: investorId },
  });

  if (!tokenStorage) {
    tokenStorage = new TokensStorage();
    tokenStorage.investorId = investorId;
    tokenStorage.amount = 0;
  }
  tokenStorage.amount += tokenAmount;
  tokenStorage = await getRepository(TokensStorage).save(tokenStorage);
  return tokenStorage;
};

export const createTokensStorage = async (investorId: Investor['id']) => {
  const tokenStorage = new TokensStorage();
  tokenStorage.investorId = investorId;
  tokenStorage.amount = 0;
  return tokenStorage;
};
