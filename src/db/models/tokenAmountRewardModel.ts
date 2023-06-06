import { getRepository } from 'typeorm';
import { LoyaltyProject } from '../../db/entity';
import { LoyaltyProjectScoreboardReward, ProjectType } from '../types/interfaces/loyalty';

class TokenAmountRewardModel {
  async createInLoyaltyProject(tokenAmountReward, rewardId: number, loyaltyProjectId: number) {
    const repository = getRepository(LoyaltyProject);
    const project = await repository.findOne({ id: loyaltyProjectId });

    if (!project) throw new Error(`Loyalty project with id ${loyaltyProjectId} doesn't exist`);

    let reward: LoyaltyProjectScoreboardReward | null | undefined = null;
    if (project.projectType === ProjectType.Scoreboard) {
      reward = await project.body.scoreboardRewards.rewards.find((p) => p.id === rewardId);
    } else if (project.projectType === ProjectType.LuckyDraw) {
      reward = await project.body.luckyDrawRewards.rewards.find((p) => p.id === rewardId);
    }

    if (!reward)
      throw new Error(`Reward with id ${rewardId} inside Project with id: ${loyaltyProjectId} doesn't exist`);
    reward.tokens.push(tokenAmountReward);
    await repository.update({ id: loyaltyProjectId }, project);
    return tokenAmountReward;
  }
}

export const tokenAmountModel = new TokenAmountRewardModel();
