import { getRepository, Repository } from 'typeorm';
import { LoyaltyProject } from '../../db/entity';
import { RewardType } from '../types/interfaces/loyalty';

class RewardModel {
  async createRewardsByProjectIdToLoyaltyProject(reward, loyaltyProjectId) {
    const repository: Repository<LoyaltyProject> = getRepository(LoyaltyProject);
    const loyaltyProject = await repository.findOne({ id: loyaltyProjectId });
    const computeId = () => {
      const lastReward =
        loyaltyProject?.body.scoreboardRewards[loyaltyProject?.body.scoreboardRewards.rewards.length - 1];
      return lastReward ? lastReward.id + 1 : 1;
    };
    loyaltyProject?.body.scoreboardRewards.rewards.push({
      ...reward,
      id: computeId(),
      tokens: [],
    });
    await repository.update({ id: loyaltyProjectId }, { body: loyaltyProject?.body });
    return loyaltyProject?.body.scoreboardRewards.rewards[loyaltyProject?.body.scoreboardRewards.rewards.length - 1];
  }

  async deleteAllByProjectIdFromLoyaltyProject(loyaltyProjectId, type: RewardType) {
    const repository: Repository<LoyaltyProject> = getRepository(LoyaltyProject);
    const loyaltyProject = await repository.findOne(loyaltyProjectId);

    if (!loyaltyProject) throw new Error(`Project with id ${loyaltyProjectId} doesn't exist`);

    if (type === 'scoreboard') {
      loyaltyProject.body.scoreboardRewards.rewards = [];
    } else if (type === 'luckyDraw') {
      loyaltyProject.body.luckyDrawRewards.rewards = [];
    }
    return repository.update({ id: loyaltyProjectId }, { body: loyaltyProject?.body });
  }

  async getByIdFromLoyaltyProject(id, loyaltyProjectId) {
    const repository: Repository<LoyaltyProject> = getRepository(LoyaltyProject);
    const loyaltyProject = await repository.findOne(loyaltyProjectId);
    if (!loyaltyProject) throw new Error(`Project with id ${loyaltyProjectId} doesn't exist`);
    return loyaltyProject.body.scoreboardRewards.rewards.find((reward) => reward.id === id);
  }

  async getAllByLoyaltyProjectIdFromLoyaltyProject(loyaltyProjectId) {
    const repository: Repository<LoyaltyProject> = getRepository(LoyaltyProject);
    const loyaltyProject = await repository.findOne(loyaltyProjectId);
    if (!loyaltyProject) throw new Error(`Project with id ${loyaltyProjectId} doesn't exist`);
    return loyaltyProject.body.scoreboardRewards;
  }
}

export const rewardModel = new RewardModel();
