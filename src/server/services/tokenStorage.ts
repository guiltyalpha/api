import { getRepository } from 'typeorm';
import { Investor, TokensStorage } from '../../db/entity';
import { tokensStorageModel } from '../models/tokensStorageModel';

export const updateTokensStorage = async (investorId: Investor['id'], tokenAmount: number) => {
  let tokenStorage = await getRepository(TokensStorage).findOne({
    where: { investorId: investorId },
  });
  tokensStorageModel.getByInvestorId(investorId);

  if (!tokenStorage) {
    tokenStorage = await tokensStorageModel.create(investorId);
  }
  tokenStorage.amount += tokenAmount;
  tokenStorage = await tokensStorageModel.update(tokenStorage);
  return tokenStorage;
};
