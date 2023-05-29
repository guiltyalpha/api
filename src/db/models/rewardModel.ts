import { getRepository, Repository } from 'typeorm';
import { LoyaltyProject, Reward } from '../../db/entity';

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

  //Methods for version with JSONB column in LoyaltyProject table

  async createRewardsByProjectIdToLoyaltyProject(reward, loyaltyProjectId) {
    const repository: Repository<LoyaltyProject> = getRepository(LoyaltyProject);
    const loyaltyProject = await repository.findOne(loyaltyProjectId);
    const computeId = () => {
      const lastReward = loyaltyProject?.body.scoreboardRewards[loyaltyProject?.body.scoreboardRewards.length - 1];
      return lastReward ? lastReward.id + 1 : 1;
    };
    loyaltyProject?.body.scoreboardRewards.push({
      ...reward,
      id: computeId(),
      tokenAmountRewards: [],
    });
    await repository.update({ id: loyaltyProjectId }, { body: loyaltyProject?.body });
    return loyaltyProject?.body.scoreboardRewards[loyaltyProject?.body.scoreboardRewards.length - 1];
  }

  async deleteAllByProjectIdFromLoyaltyProject(loyaltyProjectId) {
    const repository: Repository<LoyaltyProject> = getRepository(LoyaltyProject);
    const loyaltyProject = await repository.findOne(loyaltyProjectId);

    if (!loyaltyProject) throw new Error(`Project with id ${loyaltyProjectId} doesn't exist`);

    loyaltyProject.body.scoreboardRewards = [];
    return repository.update({ id: loyaltyProjectId }, { body: loyaltyProject?.body });
  }

  async getByIdFromLoyaltyProject(id, loyaltyProjectId) {
    const repository: Repository<LoyaltyProject> = getRepository(LoyaltyProject);
    const loyaltyProject = await repository.findOne(loyaltyProjectId);
    if (!loyaltyProject) throw new Error(`Project with id ${loyaltyProjectId} doesn't exist`);
    return loyaltyProject.body.scoreboardRewards.find((reward) => reward.id === id);
  }

  async getAllByLoyaltyProjectIdFromLoyaltyProject(loyaltyProjectId) {
    const repository: Repository<LoyaltyProject> = getRepository(LoyaltyProject);
    const loyaltyProject = await repository.findOne(loyaltyProjectId);
    if (!loyaltyProject) throw new Error(`Project with id ${loyaltyProjectId} doesn't exist`);
    return loyaltyProject.body.scoreboardRewards;
  }
}

export const rewardModel = new RewardModel();
