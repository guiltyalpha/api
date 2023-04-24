import { getRepository, Repository } from 'typeorm';
import { QuestRewardEntity } from '../../entity/v2/QuestReward.entity';

export class RewardModel {
  private readonly reward: Repository<QuestRewardEntity>;
  constructor() {
    this.reward = getRepository(QuestRewardEntity);
  }
  getAllByLoyaltyProjectId(questProjectId) {
    return this.reward.find({ where: { questProjectId }, relations: ['tokenAmountRewards'] });
  }

  getById(id: number) {
    return this.reward.findOne({
      id,
    });
  }

  create(reward) {
    return this.reward.save(reward);
  }

  deleteAllByLoyaltyProjectId(questProjectId) {
    return this.reward.delete({ questProjectId });
  }
}

export const rewardModel = new RewardModel();
