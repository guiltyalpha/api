import { LoyaltyProject } from '../../../db/entity';
import { rewardModel, loyaltyProjectModel, tokenModel, tokenAmountModel } from '../../../db/models/';

import { WrongParameterError } from '../../errors';
import { CreateOrReplaceRewardsDto } from '../../types/dto/loyalty/LoyaltyProjectRewardDto';

export const getLoyaltyProjectRewards = async (loyaltyProjectId) => {
  const rules = await rewardModel.getAllByLoyaltyProjectIdFromLoyaltyProject(loyaltyProjectId);
  return rules;
};

export const createOrReplaceRewards = async (
  loyaltyProjectId: LoyaltyProject['id'],
  rewards: CreateOrReplaceRewardsDto[],
) => {
  validateRules(rewards);

  const loyaltyProject = await loyaltyProjectModel.getById(loyaltyProjectId);

  if (!loyaltyProject) throw new WrongParameterError(`project doesn't exist`);

  await rewardModel.deleteAllByLoyaltyProjectId(loyaltyProjectId);
  await rewardModel.deleteAllByProjectIdFromLoyaltyProject(loyaltyProjectId);

  const createdRewards = await createRewards(rewards, loyaltyProjectId);
  return createdRewards;
};

const validateRules = (rewards: CreateOrReplaceRewardsDto[]) => {
  rewards.forEach((reward) => {
    if (reward.startPlace > reward.endPlace)
      throw new WrongParameterError(`endPlace (${reward.endPlace}) cant be less then startPlace(${reward.startPlace})`);
  }, 0);
};

export const createRewards = async (rewards: CreateOrReplaceRewardsDto[], loyaltyProjectId: LoyaltyProject['id']) => {
  for (const reward of rewards) {
    const rewardData = {
      startPlace: reward.startPlace,
      endPlace: reward.endPlace,
      whitelisting: reward.whitelisting,
      loyaltyProjectId: loyaltyProjectId,
    };
    await rewardModel.create(rewardData);
    const createdReward = await rewardModel.createRewardsByProjectIdToLoyaltyProject(rewardData, loyaltyProjectId);
    for (const token of reward.tokens) {
      const exToken = await tokenModel.getById(token.id);
      if (!exToken) {
        throw new WrongParameterError(`Token with token.id = ${token.id} doesn't exist `);
      }
      const tokenRewardData = {
        amount: token.amount,
        tokenId: exToken.id,
        rewardId: createdReward?.id,
        token: exToken,
      };
      await tokenAmountModel.create(tokenRewardData);
      await tokenAmountModel.createInLoyaltyProject(tokenRewardData, createdReward!.id, loyaltyProjectId);
    }
  }

  return rewardModel.getAllByLoyaltyProjectIdFromLoyaltyProject(loyaltyProjectId);
};
