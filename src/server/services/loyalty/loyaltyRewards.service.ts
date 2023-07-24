import { LoyaltyProject } from '../../../db/entity';
import { LoyaltyReward } from '../../../db/entity/LoyaltyReward';
import { loyaltyProjectModel, tokenModel } from '../../../db/models';
import { loyaltyRewardModel } from '../../../db/models/loyaltyRewardModel';
import { CreateLoyaltyRewardDto } from '../../../db/types/interfaces/loyalty/reward';
import { Logger } from '../../helpers/dataDogLogger';
const dataDogLogger = new Logger();

export const createLoyaltyRewad = async (
  loyaltyProjectLinkTitle: LoyaltyProject['linkTitle'],
  data: CreateLoyaltyRewardDto,
) => {
  const loyaltyProject = await loyaltyProjectModel.getByLinkTitle(loyaltyProjectLinkTitle);
  if (!loyaltyProject) throw new Error(`loyaltyProject doesn't exist`);

  const token = await tokenModel.getById(Number(data.tokenId));
  if (!token) throw new Error(`token doesn't exist`);

  const loyaltyReward = new LoyaltyReward();
  loyaltyReward.amount = data.amount;
  loyaltyReward.isClaimable = data.isClaimable;
  loyaltyReward.description = data.description;
  loyaltyReward.startPlace = data.startPlace;
  loyaltyReward.endPlace = data.endPlace;
  loyaltyReward.loyaltyProjectId = loyaltyProject.id;
  loyaltyReward.tokenId = data.tokenId;

  dataDogLogger.info('createLoyaltyRewad', { loyaltyReward });
  await loyaltyRewardModel.create(loyaltyReward);
};
