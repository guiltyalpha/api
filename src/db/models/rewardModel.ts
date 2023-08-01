import { getRepository, Repository } from 'typeorm';
import { LoyaltyProject } from '../../db/entity';
import { LoyaltyProjectScoreboardReward, QuestType } from '../types/interfaces/loyalty';

class RewardModel {
  async createRewardsByProjectIdToLoyaltyProject(reward, loyaltyProjectId) {
    const repository: Repository<LoyaltyProject> = getRepository(LoyaltyProject);
    const loyaltyProject = await repository.findOne({ id: loyaltyProjectId });
    const computeId = () => {
      let rewards;

      const lastReward = rewards[rewards.length - 1];
      return lastReward ? lastReward.id + 1 : 1;
    };

    await repository.update({ id: loyaltyProjectId }, { body: loyaltyProject?.body });

    let rewards;

    if (loyaltyProject?.projectType === QuestType.LuckyDraw) {
      rewards = loyaltyProject?.body.luckyDrawRewards.rewards;
    } else if (loyaltyProject?.projectType === QuestType.Scoreboard) {
      rewards = loyaltyProject?.body.scoreboardRewards.rewards;
    } else if (loyaltyProject?.projectType === QuestType.Guaranteed) {
      rewards = loyaltyProject?.body.guaranteedRewards.rewards;
    }

    return rewards[rewards.length - 1];
  }

  async deleteAllByProjectIdFromLoyaltyProject(loyaltyProjectId) {
    const repository: Repository<LoyaltyProject> = getRepository(LoyaltyProject);
    const loyaltyProject = await repository.findOne(loyaltyProjectId);

    if (!loyaltyProject) throw new Error(`Project with id ${loyaltyProjectId} doesn't exist`);

    if (loyaltyProject.projectType === QuestType.Scoreboard) {
      loyaltyProject.body.scoreboardRewards.rewards = [];
    } else if (loyaltyProject.projectType === QuestType.LuckyDraw) {
      loyaltyProject.body.luckyDrawRewards.rewards = [];
    }
    return repository.update({ id: loyaltyProjectId }, { body: loyaltyProject?.body });
  }

  async getAllByLoyaltyProjectIdFromLoyaltyProject(loyaltyProjectId) {
    const repository: Repository<LoyaltyProject> = getRepository(LoyaltyProject);
    const loyaltyProject = await repository.findOne(loyaltyProjectId);
    if (!loyaltyProject) throw new Error(`Project with id ${loyaltyProjectId} doesn't exist`);
    return loyaltyProject.projectType === QuestType.LuckyDraw
      ? loyaltyProject.body.luckyDrawRewards
      : loyaltyProject.body.scoreboardRewards;
  }
}

export const rewardModel = new RewardModel();
