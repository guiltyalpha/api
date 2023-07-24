import { getRepository } from 'typeorm';
import { LoyaltyReward } from '../entity/LoyaltyReward';

class LoyaltyRewardModel {
  create(loyaltyReward) {
    return getRepository(LoyaltyReward).save(loyaltyReward);
  }

  getAll() {
    return getRepository(LoyaltyReward)
      .createQueryBuilder('loyaltyReward')
      .leftJoinAndSelect('loyaltyReward.token', 'token')
      .getMany();
  }

  async getById(id: number) {
    return await getRepository(LoyaltyReward).findOne(id);
  }
}

export const loyaltyRewardModel = new LoyaltyRewardModel();
