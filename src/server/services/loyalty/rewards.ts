import { LoyaltyProject } from '../../../db/entity';
import { rewardModel, tokenAmountModel, tokenModel } from '../../../db/models';
import { CreateOrReplaceRewardsDto } from '../../types/dto/loyalty/LoyaltyProjectRewardDto';

export const createRewards = async (rewards: CreateOrReplaceRewardsDto[], loyaltyProjectId: LoyaltyProject['id']) => {
  await rewardModel.deleteAllByLoyaltyProjectId(loyaltyProjectId);

  for (const reward of rewards) {
    const rewardData = {
      startPlace: reward.startPlace,
      endPlace: reward.endPlace,
      whitelisting: reward.whitelisting,
      loyaltyProjectId: loyaltyProjectId,
    };
    const createdReward = await rewardModel.create(rewardData);
    for (const token of reward.tokens) {
      const exToken = await tokenModel.getById(token.id);
      if (!exToken) {
        throw new Error(`Token with token.id = ${token.id} doesn't exist `);
      }
      const tokenRewadData = {
        amount: token.amount,
        tokenId: exToken.id,
        rewardId: createdReward.id,
      };
      await tokenAmountModel.create(tokenRewadData);
    }
  }

  return rewardModel.getAllByLoyaltyProjectId(loyaltyProjectId);
};
