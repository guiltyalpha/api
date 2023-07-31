import { getConnection } from 'typeorm';
import { LoyaltyProject } from '../../../db/entity';
import { LoyaltyReward } from '../../../db/entity/LoyaltyReward';
import { tokenModel } from '../../../db/models';
import { loyaltyRewardModel } from '../../../db/models/loyaltyRewardModel';
import { CreateLoyaltyRewardDto } from '../../../db/types/interfaces/loyalty/reward';
import { BadRequestError, BadRequestErrorKeys } from '../../errors';
import { Logger } from '../../helpers/dataDogLogger';
const dataDogLogger = new Logger();

export const createLoyaltyRewards = async (loyaltyProject: LoyaltyProject, rewards: CreateLoyaltyRewardDto[]) => {
  const queryRunner = getConnection().createQueryRunner();
  await queryRunner.startTransaction();

  try {
    for (const reward of rewards) {
      const token = await tokenModel.getById(Number(reward.tokenId));
      if (!token) throw new BadRequestError(BadRequestErrorKeys.NotValidDataProvided, "token doesn't exist");

      if (reward.amount <= 0) {
        throw new BadRequestError(BadRequestErrorKeys.NotValidDataProvided, 'amount can not be less than 0');
      }

      const loyaltyReward = new LoyaltyReward();
      loyaltyReward.amount = reward.amount;
      loyaltyReward.isClaimable = reward.isClaimable;
      loyaltyReward.description = reward.description;
      loyaltyReward.startPlace = reward.startPlace ?? 0;
      loyaltyReward.endPlace = reward.endPlace ?? 0;
      loyaltyReward.loyaltyProjectId = loyaltyProject.id;
      loyaltyReward.tokenId = reward.tokenId;

      if (reward.id) {
        const existingReward = await loyaltyRewardModel.getById(Number(reward.id || 0));
        if (!existingReward)
          throw new BadRequestError(BadRequestErrorKeys.NotValidDataProvided, 'Provided id is not valid');
        loyaltyReward.id = Number(reward.id);
      }

      dataDogLogger.info('createLoyaltyRewad', { loyaltyReward });
      await queryRunner.manager.save(LoyaltyReward, loyaltyReward);
    }

    await queryRunner.commitTransaction();
  } catch (error) {
    await queryRunner.rollbackTransaction();
    throw error;
  } finally {
    await queryRunner.release();
  }
};

export const updateLoyaltyRewads = async (loyaltyProject: LoyaltyProject, rewards: CreateLoyaltyRewardDto[]) => {
  for (const reward of rewards) {
    if (!reward.id) {
      throw new BadRequestError(BadRequestErrorKeys.NotValidDataProvided, 'id is requred for reward put method');
    }
  }

  await createLoyaltyRewards(loyaltyProject, rewards);

  const projectRewards = await loyaltyRewardModel.getAllByProjectId(loyaltyProject.id);
  for (const reward of projectRewards) {
    const found = rewards.some((bodyElem) => reward.id === bodyElem.id);
    if (!found) {
      await loyaltyRewardModel.deleteById(reward.id);
    }
  }
};
