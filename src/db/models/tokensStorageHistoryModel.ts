import { getRepository } from 'typeorm';
import { TokensStorageHistory } from '../../db/entity';
import { TokensStorageHistoryTypes } from '../../shared/types/interfaces';

class TokensStorageHistoryModel {
  getByTokenSotrageId(tokenSotrageId: number) {
    return getRepository(TokensStorageHistory).find({
      where: { tokenSotrageId },
    });
  }

  getByLoyaltyProjectId(tokenSotrageId: number, loyaltyProjectId: number) {
    return getRepository(TokensStorageHistory).find({
      where: { loyaltyProjectId, tokenSotrageId },
    });
  }

  create(tokensStorageHistory: TokensStorageHistory) {
    return getRepository(TokensStorageHistory).save(tokensStorageHistory);
  }

  updateTokensHistory(
    tokenAmount: number,
    tokenSotrageId: number,
    type: TokensStorageHistoryTypes,
    loyaltyProjectId?: number,
  ) {
    const tokenStorageHistory = new TokensStorageHistory();
    tokenStorageHistory.tokenSotrageId = tokenSotrageId;
    if (loyaltyProjectId) {
      tokenStorageHistory.loyaltyProjectId = loyaltyProjectId;
    }

    tokenStorageHistory.amount = tokenAmount;
    tokenStorageHistory.type = type;
    return getRepository(TokensStorageHistory).save(tokenStorageHistory);
  }
}

export const tokensStorageHistoryModel = new TokensStorageHistoryModel();
