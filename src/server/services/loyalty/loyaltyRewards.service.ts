import { LoyaltyProject } from '../../../db/entity';
import { LoyaltyReward } from '../../../db/entity/LoyaltyReward';
import { loyaltyProjectModel } from '../../../db/models';
import { loyaltyRewardModel } from '../../../db/models/loyaltyRewardModel';
import { CreateLoyaltyRewardDto } from '../../../db/types/interfaces/loyalty/reward';

export const createLoyaltyRewad = async (
  loyaltyProjectLinkTitle: LoyaltyProject['linkTitle'],
  data: CreateLoyaltyRewardDto,
) => {
  const loyaltyReward = new LoyaltyReward();
  loyaltyReward.amount = data.amount;
  loyaltyReward.isClaimable = data.isClaimable;
  loyaltyReward.description = data.description;
  loyaltyReward.startPlace = data.startPlace;
  loyaltyReward.endPlace = data.endPlace;
  loyaltyReward.loyaltyProjectId = data.loyaltyProjectId;
  loyaltyReward.tokenId = data.tokenId;

  await loyaltyRewardModel.create(data);

  return false;
};
