import { rewardModel } from '../../../db/models/';

import { WrongParameterError } from '../../errors';
import { CreateOrReplaceRewardsDto } from '../../../db/types/interfaces/loyalty/LoyaltyProjectRewardDto';

export const getLoyaltyProjectRewards = async (loyaltyProjectId) => {
  const rules = await rewardModel.getAllByLoyaltyProjectIdFromLoyaltyProject(loyaltyProjectId);
  return rules;
};
