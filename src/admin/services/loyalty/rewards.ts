import { rewardModel } from '../../../db/models/';

import { WrongParameterError } from '../../errors';
import { CreateOrReplaceRewardsDto } from '../../types/dto/loyalty/LoyaltyProjectRewardDto';

export const getLoyaltyProjectRewards = async (loyaltyProjectId) => {
  const rules = await rewardModel.getAllByLoyaltyProjectIdFromLoyaltyProject(loyaltyProjectId);
  return rules;
};
