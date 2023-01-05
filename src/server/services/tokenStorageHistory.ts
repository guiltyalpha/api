import { getRepository } from 'typeorm';
import { LoyaltyProject, TokensStorageHistory, TokensStorage } from '../../db/entity';
import { TokensStorageHistoryTypes } from '../../shared/interfaces/index';

export const updateTokensHistory = async (
  tokenAmount: number,
  tokenSotrageId: TokensStorage['id'],
  type: TokensStorageHistoryTypes,
  loyaltyProjectId?: LoyaltyProject['id'],
) => {
  const tokenStorageHistory = new TokensStorageHistory();
  tokenStorageHistory.tokenSotrageId = tokenSotrageId;
  if (loyaltyProjectId) {
    tokenStorageHistory.loyaltyProjectId = loyaltyProjectId;
  }

  tokenStorageHistory.amount = tokenAmount;
  tokenStorageHistory.type = type;
  await getRepository(TokensStorageHistory).save(tokenStorageHistory);
};
