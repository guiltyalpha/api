import { Investor } from '../../db/entity';
import { tokensStorageModel } from '../../db/models/tokensStorageModel';

export const updateTokensStorage = async (investorId: Investor['id'], tokenAmount: number) => {
  console.log(`investorId: Investor['id']`, investorId);
  console.log(`tokenAmount`, tokenAmount);
  let tokenStorage = await tokensStorageModel.getByInvestorId(investorId);
  console.log(`tokenStorage`, tokenStorage);
  if (!tokenStorage) {
    tokenStorage = await tokensStorageModel.create(investorId);
  }
  if (tokenAmount > 0) {
    tokenStorage.amount = Number((tokenStorage.amount + tokenAmount).toFixed(2));
    tokenStorage = await tokensStorageModel.update(tokenStorage);
  }
  return tokenStorage;
};
