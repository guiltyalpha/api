import { getRepository } from 'typeorm';
import { LoyaltyReward } from '../entity/LoyaltyReward';

class LoyaltyRewardModel {
  create(loyaltyReward) {
    return getRepository(LoyaltyReward).save(loyaltyReward);
  }

  update(loyaltyReward: LoyaltyReward) {
    return getRepository(LoyaltyReward).save(loyaltyReward);
  }

  async deleteById(loyaltyRewardId: number) {
    return getRepository(LoyaltyReward).delete({ id: loyaltyRewardId });
  }

  getAll() {
    return getRepository(LoyaltyReward)
      .createQueryBuilder('loyaltyReward')
      .leftJoinAndSelect('loyaltyReward.contract', 'contract')
      .getMany();
  }

  getAllByProjectId(projectId: number) {
    return getRepository(LoyaltyReward)
      .createQueryBuilder('loyaltyReward')
      .leftJoinAndSelect('loyaltyReward.contract', 'contract')
      .where({ loyaltyProjectId: projectId })
      .getMany();
  }

  async getById(id: number) {
    return await getRepository(LoyaltyReward).findOne(id);
  }

  async deleteByProjectId(projectId: number) {
    return getRepository(LoyaltyReward).delete({ loyaltyProjectId: projectId });
  }
}

export const loyaltyRewardModel = new LoyaltyRewardModel();
