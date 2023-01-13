import { Investor } from '../../db/entity';
import { tokensStorageModel } from '../../db/models/tokensStorageModel';

export const updateTokensStorage = async (investorId: Investor['id'], tokenAmount: number) => {
  let tokenStorage = await tokensStorageModel.getByInvestorId(investorId);

  if (!tokenStorage) {
    tokenStorage = await tokensStorageModel.create(investorId);
  }
  tokenStorage.amount += tokenAmount;
  tokenStorage = await tokensStorageModel.update(tokenStorage);
  return tokenStorage;
};
