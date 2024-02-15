import { LoyaltyProject, LoyaltyReward } from '../../../db/entity';
import { tokensStorageHistoryModel } from '../../../db/models';
import { updateTokensStorage } from '../tokenStorage';
import { TokensStorageHistoryTypes } from '../../../db/types/interfaces/interface-index';

export const claimGuaranteedRewards = async (
  loyaltyProject: LoyaltyProject,
  investorId: number,
  aqRewards: LoyaltyReward[],
) => {
  await Promise.all(
    aqRewards.map(async (reward) => {
      const tokenStorage = await updateTokensStorage(investorId, reward.amount);

      await tokensStorageHistoryModel.updateTokensHistory({
        tokenAmount: reward.amount,
        tokenStorageId: tokenStorage.id,
        type: TokensStorageHistoryTypes.loyaltyProject,
        loyaltyProjectId: loyaltyProject.id,
      });
    }),
  );
  return true;
};
