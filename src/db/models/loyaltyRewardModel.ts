import { getRepository } from 'typeorm';
import { LoyaltyReward } from '../entity/LoyaltyReward';

class LoyaltyRewardModel {
  create(loyaltyReward) {
    return getRepository(LoyaltyReward).save(loyaltyReward);
  }
}

export const loyaltyRewardModel = new LoyaltyRewardModel();
