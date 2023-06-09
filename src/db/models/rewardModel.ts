import { getRepository, Repository } from 'typeorm';
import { LoyaltyProject } from '../../db/entity';

class RewardModel {
  async createRewardsByProjectIdToLoyaltyProject(reward, loyaltyProjectId) {
    const repository: Repository<LoyaltyProject> = getRepository(LoyaltyProject);
    const loyaltyProject = await repository.findOne({ id: loyaltyProjectId });
    const computeId = () => {
      const lastReward =
        loyaltyProject?.body?.scoreboardRewards?.rewards?.[loyaltyProject?.body.scoreboardRewards.rewards.length - 1];
      return (lastReward?.id || 0) + 1;
    };
    loyaltyProject?.body.scoreboardRewards.rewards.push({
      ...reward,
      id: computeId(),
      tokens: [],
    });
    await repository.update({ id: loyaltyProjectId }, { body: loyaltyProject?.body });
    return loyaltyProject?.body.scoreboardRewards.rewards[loyaltyProject?.body.scoreboardRewards.rewards.length - 1];
  }

  async deleteAllByProjectIdFromLoyaltyProject(loyaltyProjectId) {
    const repository: Repository<LoyaltyProject> = getRepository(LoyaltyProject);
    const loyaltyProject = await repository.findOne(loyaltyProjectId);

    if (!loyaltyProject) throw new Error(`Project with id ${loyaltyProjectId} doesn't exist`);

    loyaltyProject.body.scoreboardRewards.rewards = [];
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
