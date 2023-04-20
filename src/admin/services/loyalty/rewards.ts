import { QuestProject } from '../../../db/entity';
import { rewardModel, questProjectModel, tokenModel, tokenAmountModel } from '../../../db/models/';

import { WrongParameterError } from '../../errors';
import { CreateOrReplaceRewardsDto } from '../../types/dto/loyalty/LoyaltyProjectRewardDto';

export const getLoyaltyProjectRewards = async (loyaltyProjectId) => {
  const rules = await rewardModel.getAllByLoyaltyProjectId(loyaltyProjectId);
  return rules;
};

export const createOrReplaceRewards = async (
  loyaltyProjectId: QuestProject['id'],
  rewards: CreateOrReplaceRewardsDto[],
) => {
  validateRules(rewards);

  const loyaltyProject = await questProjectModel.getById(loyaltyProjectId);

  if (!loyaltyProject) throw new WrongParameterError(`project doesn't exist`);

  await rewardModel.deleteAllByLoyaltyProjectId(loyaltyProjectId);

  const createdRewards = await createRewards(rewards, loyaltyProjectId);
  return createdRewards;
};

const validateRules = (rewards: CreateOrReplaceRewardsDto[]) => {
  rewards.forEach((reward) => {
    if (reward.startPlace > reward.endPlace)
      throw new WrongParameterError(`endPlace (${reward.endPlace}) cant be less then startPlace(${reward.startPlace})`);
  }, 0);
};

export const createRewards = async (rewards: CreateOrReplaceRewardsDto[], loyaltyProjectId: QuestProject['id']) => {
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
        throw new WrongParameterError(`Token with token.id = ${token.id} doesn't exist `);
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
