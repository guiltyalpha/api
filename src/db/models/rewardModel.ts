import { getRepository } from 'typeorm';
import { Reward } from '../../db/entity';

class RewardModel {
  getAllByLoyaltyProjectId(loyaltyProjectId) {
    return getRepository(Reward).find({ where: { loyaltyProjectId } });
  }

  getById(id: number) {
    return getRepository(Reward).findOne({
      id,
    });
  }

  insert(reward) {
    return getRepository(Reward).insert(reward);
  }

  deleteAllByLoyaltyProjectId(loyaltyProjectId) {
    return getRepository(Reward).delete({ loyaltyProjectId });
  }
}

export const rewardModel = new RewardModel();
