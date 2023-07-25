import { LoyaltyProject } from '../../../db/entity';
import { LoyaltyReward } from '../../../db/entity/LoyaltyReward';
import { loyaltyProjectModel, tokenModel } from '../../../db/models';
import { loyaltyRewardModel } from '../../../db/models/loyaltyRewardModel';
import { CreateLoyaltyRewardDto } from '../../../db/types/interfaces/loyalty/reward';
import { BadRequestError, BadRequestErrorKeys } from '../../errors';
import { Logger } from '../../helpers/dataDogLogger';
const dataDogLogger = new Logger();

export const createLoyaltyRewad = async (
  loyaltyProjectLinkTitle: LoyaltyProject['linkTitle'],
  data: CreateLoyaltyRewardDto,
) => {
  const loyaltyProject = await loyaltyProjectModel.getByLinkTitle(loyaltyProjectLinkTitle);
  if (!loyaltyProject) throw new Error(`loyaltyProject doesn't exist`);

  const token = await tokenModel.getById(Number(data.tokenId));
  if (!token) throw new BadRequestError(BadRequestErrorKeys.NotValidDataProvided, "token doesn't exist");

  const loyaltyReward = new LoyaltyReward();
  loyaltyReward.amount = data.amount;
  loyaltyReward.isClaimable = data.isClaimable;
  loyaltyReward.description = data.description;
  loyaltyReward.startPlace = data.startPlace ?? 0;
  loyaltyReward.endPlace = data.endPlace ?? 0;
  loyaltyReward.loyaltyProjectId = loyaltyProject.id;
  loyaltyReward.tokenId = data.tokenId;

  if (data.id) {
    const existingReward = await loyaltyRewardModel.getById(Number(data.id || 0));
    if (!existingReward)
      throw new BadRequestError(BadRequestErrorKeys.NotValidDataProvided, 'Provided id is not valid');
    loyaltyReward.id = Number(data.id);
  }

  dataDogLogger.info('createLoyaltyRewad', { loyaltyReward });
  await loyaltyRewardModel.update(loyaltyReward);
};
