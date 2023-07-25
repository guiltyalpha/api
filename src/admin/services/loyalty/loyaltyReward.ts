import { getRepository } from 'typeorm';

import { LoyaltyProject, LoyaltyReward } from '../../../db/entity';
import { WrongParameterError } from '../../errors';
import { getLoyaltyProject } from './loyaltyProject';
import { CreateLoyaltyRewardDto } from '../../../db/types/interfaces/loyalty/reward';
import { loyaltyRewardModel } from '../../../db/models/loyaltyRewardModel';

export const createLoyaltyReward = async (loyaltyProjectId: number, createTaskDto: CreateLoyaltyRewardDto) => {
  const loyaltyProject = await getLoyaltyProject(loyaltyProjectId);
  if (!loyaltyProject) throw new WrongParameterError(`loyaltyProject doesn't exist`);

  const loyaltyReward = new LoyaltyReward();
  loyaltyReward.amount = createTaskDto.amount;
  loyaltyReward.isClaimable = createTaskDto.isClaimable;
  loyaltyReward.description = createTaskDto.description;
  loyaltyReward.startPlace = createTaskDto.startPlace ?? 0;
  loyaltyReward.endPlace = createTaskDto.endPlace ?? 0;
  loyaltyReward.loyaltyProjectId = loyaltyProject.id;
  loyaltyReward.tokenId = createTaskDto.tokenId;

  return await loyaltyRewardModel.create(loyaltyReward);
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
