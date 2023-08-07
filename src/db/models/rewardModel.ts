import { getRepository, Repository } from 'typeorm';
import { LoyaltyProject } from '../../db/entity';
import { LoyaltyProjectScoreboardReward, QuestType } from '../types/interfaces/loyalty';

class RewardModel {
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
