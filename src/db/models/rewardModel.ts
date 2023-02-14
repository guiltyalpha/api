import { getRepository } from 'typeorm';
import { Reward } from '../../db/entity';

class RewardModel {
  getAllByLoyaltyProjectId(loyaltyProjectId) {
    return getRepository(Reward).find({ where: { loyaltyProjectId }, relations: ['tokenAmountRewards'] });
  }

  getById(id: number) {
    return getRepository(Reward).findOne({
      id,
    });
  }

  create(reward) {
    return getRepository(Reward).save(reward);
  }

  deleteAllByLoyaltyProjectId(loyaltyProjectId) {
    return getRepository(Reward).delete({ loyaltyProjectId });
  }
}

export const rewardModel = new RewardModel();
