import { getConnection, getRepository } from 'typeorm';

import { LoyaltyProject, LoyaltyReward } from '../../../db/entity';
import { WrongParameterError } from '../../errors';
import { getLoyaltyProject } from './loyaltyProject';
import { CreateLoyaltyRewardDto } from '../../../db/types/interfaces/loyalty/reward';
import { loyaltyRewardModel } from '../../../db/models/loyaltyRewardModel';
import { Logger } from '../../helpers/dataDogLogger';
import { loyaltyProjectModel, contractModel } from '../../../db/models';
const dataDogLogger = new Logger();

export const createLoyaltyRewards = async (projectId: number, rewards: CreateLoyaltyRewardDto[]) => {
  const queryRunner = getConnection().createQueryRunner();
  await queryRunner.startTransaction();

  try {
    for (const reward of rewards) {
      const loyaltyProject = await loyaltyProjectModel.getById(projectId);
      if (!loyaltyProject) throw new Error(`loyaltyProject doesn't exist`);

      const token = await contractModel.getById(Number(reward.contractId));
      if (!token) throw new Error("token doesn't exist");

      if (reward.amount <= 0) {
        throw new Error('amount can not be less than 0');
      }

      const loyaltyReward = new LoyaltyReward();
      loyaltyReward.amount = reward.amount;
      loyaltyReward.isClaimable = reward.isClaimable;
      loyaltyReward.description = reward.description;
      loyaltyReward.startPlace = reward.startPlace ?? 0;
      loyaltyReward.endPlace = reward.endPlace ?? 0;
      loyaltyReward.loyaltyProjectId = loyaltyProject.id;
      loyaltyReward.contractId = reward.contractId;

      if (reward.id) {
        const existingReward = await loyaltyRewardModel.getById(Number(reward.id || 0));
        if (!existingReward) throw new Error('Provided id is not valid');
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

export const updateLoyaltyRewards = async (projectId: number, rewards: CreateLoyaltyRewardDto[]) => {
  for (const reward of rewards) {
    if (!reward.id) {
      throw new Error('single reward is requred for put method');
    }
  }

  await createLoyaltyRewards(projectId, rewards);
};

export const getLoyaltyRewards = async (loyaltyProjectId: LoyaltyProject['id']) => {
  const loyaltyProject = await getLoyaltyProject(loyaltyProjectId);
  if (!loyaltyProject) throw new WrongParameterError(`loyaltyProject doesn't exist`);

  const loyaltyRewards = await getRepository(LoyaltyReward).find({
    where: {
      loyaltyProjectId: loyaltyProject.id,
    },
  });

  return loyaltyRewards;
};

export const getLoyaltyReward = async (loyaltyRewardId: LoyaltyReward['id']) => {
  const loyaltyReward = await loyaltyRewardModel.getById(loyaltyRewardId);

  return loyaltyReward;
};

export const deleteLoyaltyReward = async (loyaltyRewardId: LoyaltyReward['id']) => {
  return getRepository(LoyaltyReward).delete(loyaltyRewardId);
};
