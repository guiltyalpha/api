import { getRepository } from 'typeorm';
import { LoyaltyProject, TokenAmountReward } from '../../db/entity';

class TokenAmountRewardModel {
  getAllByRewardId(rewardId) {
    return getRepository(TokenAmountReward).find({ where: { rewardId } });
  }

  getById(id: number) {
    return getRepository(TokenAmountReward).findOne({
      id,
    });
  }

  async createInLoyaltyProject(tokenAmountReward, rewardId: number, loyaltyProjectId: number) {
    const repository = getRepository(LoyaltyProject);
    const project = await repository.findOne({ id: loyaltyProjectId });

    if (!project) throw new Error(`Loyalty project with id ${loyaltyProjectId} doesn't exist`);

    const reward = await project.body.scoreboardRewards.rewards.find((r) => r.id === rewardId);

    if (!reward)
      throw new Error(`Reward with id ${rewardId} inside Project with id: ${loyaltyProjectId} doesn't exist`);
    reward.tokens.push(tokenAmountReward);
    await repository.update({ id: loyaltyProjectId }, project);
    return tokenAmountReward;
  }

  delete(id) {
    return getRepository(TokenAmountReward).delete({ id });
  }
}

export const tokenAmountModel = new TokenAmountRewardModel();
