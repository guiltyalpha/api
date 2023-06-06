import { getRepository } from 'typeorm';
import { LoyaltyProject } from '../../db/entity';
import { LoyaltyProjectScoreboardReward, RewardType } from '../types/interfaces/loyalty';

class TokenAmountRewardModel {
  async createInLoyaltyProject(tokenAmountReward, rewardId: number, loyaltyProjectId: number, type: RewardType) {
    const repository = getRepository(LoyaltyProject);
    const project = await repository.findOne({ id: loyaltyProjectId });

    if (!project) throw new Error(`Loyalty project with id ${loyaltyProjectId} doesn't exist`);

    let reward: LoyaltyProjectScoreboardReward | null | undefined = null;
    if (type === 'scoreboard') {
      reward = await project.body.scoreboardRewards.rewards.find((r) => r.id === rewardId);
    } else if (type === 'luckyDraw') {
      reward = await project.body.luckyDrawRewards.rewards.find((r) => r.id === rewardId);
    }

    if (!reward)
      throw new Error(`Reward with id ${rewardId} inside Project with id: ${loyaltyProjectId} doesn't exist`);
    reward.tokens.push(tokenAmountReward);
    await repository.update({ id: loyaltyProjectId }, project);
    return tokenAmountReward;
  }
}

export const tokenAmountModel = new TokenAmountRewardModel();
