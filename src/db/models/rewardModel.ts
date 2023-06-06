import { getRepository, Repository } from 'typeorm';
import { LoyaltyProject } from '../../db/entity';
import { LoyaltyProjectScoreboardReward, ProjectType } from '../types/interfaces/loyalty';

class RewardModel {
  async createRewardsByProjectIdToLoyaltyProject(reward, loyaltyProjectId) {
    const repository: Repository<LoyaltyProject> = getRepository(LoyaltyProject);
    const loyaltyProject = await repository.findOne({ id: loyaltyProjectId });
    const computeId = () => {
      const rewards =
        loyaltyProject?.projectType === ProjectType.LuckyDraw
          ? loyaltyProject?.body.luckyDrawRewards.rewards
          : (loyaltyProject?.body.scoreboardRewards.rewards as LoyaltyProjectScoreboardReward[]);
      const lastReward = rewards[rewards.length - 1];
      return lastReward ? lastReward.id + 1 : 1;
    };

    if (loyaltyProject?.projectType === ProjectType.LuckyDraw) {
      loyaltyProject?.body.luckyDrawRewards.rewards.push({
        ...reward,
        id: computeId(),
        tokens: [],
      });
    } else {
      loyaltyProject?.body.scoreboardRewards.rewards.push({
        ...reward,
        id: computeId(),
        tokens: [],
      });
    }

    await repository.update({ id: loyaltyProjectId }, { body: loyaltyProject?.body });

    const rewards =
      loyaltyProject?.projectType === ProjectType.LuckyDraw
        ? loyaltyProject?.body.luckyDrawRewards.rewards
        : (loyaltyProject?.body.scoreboardRewards.rewards as LoyaltyProjectScoreboardReward[]);
    return rewards[rewards.length - 1];
  }

  async deleteAllByProjectIdFromLoyaltyProject(loyaltyProjectId) {
    const repository: Repository<LoyaltyProject> = getRepository(LoyaltyProject);
    const loyaltyProject = await repository.findOne(loyaltyProjectId);

    if (!loyaltyProject) throw new Error(`Project with id ${loyaltyProjectId} doesn't exist`);

    if (loyaltyProject.projectType === ProjectType.Scoreboard) {
      loyaltyProject.body.scoreboardRewards.rewards = [];
    } else if (loyaltyProject.projectType === ProjectType.LuckyDraw) {
      loyaltyProject.body.luckyDrawRewards.rewards = [];
    }
    return repository.update({ id: loyaltyProjectId }, { body: loyaltyProject?.body });
  }

  async getAllByLoyaltyProjectIdFromLoyaltyProject(loyaltyProjectId) {
    const repository: Repository<LoyaltyProject> = getRepository(LoyaltyProject);
    const loyaltyProject = await repository.findOne(loyaltyProjectId);
    if (!loyaltyProject) throw new Error(`Project with id ${loyaltyProjectId} doesn't exist`);
    return loyaltyProject.projectType === ProjectType.LuckyDraw
      ? loyaltyProject.body.luckyDrawRewards
      : loyaltyProject.body.scoreboardRewards;
  }
}

export const rewardModel = new RewardModel();
