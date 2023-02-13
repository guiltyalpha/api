import { LoyaltyProject } from '../../../db/entity';
import { rewardModel, loyaltyProjectModel } from '../../../db/models/';

import { WrongParameterError } from '../../errors';
import { CreateOrReplaceRewards } from '../../types/dto/loyalty/LoyaltyProjectRewardDto';

export const getLoyaltyProjectRewards = async (loyaltyProjectId) => {
  const rules = await rewardModel.getAllByLoyaltyProjectId(loyaltyProjectId);
  return rules;
};

export const createOrReplaceProjectTokensEarnRule = async (
  loyaltyProjectId: LoyaltyProject['id'],
  createRulesDto: CreateOrReplaceRewards,
) => {
  validateRules(createRulesDto);

  const loyaltyProject = await loyaltyProjectModel.getById(loyaltyProjectId);

  if (!loyaltyProject) throw new WrongParameterError(`project doesn't exist`);

  for (const rule of createRulesDto.rules) {
    await rewardModel.insert(rule);
  }

  const rules = await rewardModel.getAll();
  return rules;
};

const validateRules = (createReward: CreateOrReplaceRewards) => {
  createReward.rules.forEach((rule) => {
    if (rule.startPlace > rule.endPlace)
      throw new WrongParameterError(`endPlace (${rule.endPlace}) cant be less then startPlace(${rule.startPlace})`);
  }, 0);
};
