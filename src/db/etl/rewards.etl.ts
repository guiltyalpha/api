import { getRepository } from 'typeorm';
import { LoyaltyProject } from '../entity';
import { Repository } from 'typeorm/repository/Repository';
import { LoyaltyProjectScoreboardReward } from '../types/interfaces/loyalty';

export class RewardsEtl {
  static async fixScoreboardRewardsById(id: number) {
    const repository: Repository<LoyaltyProject> = getRepository(LoyaltyProject);
    const project = await repository.findOne({ id });

    if (!project) throw new Error(`Loyalty project with id ${id} doesn't exist`);

    const jsonBody = project.body || {};

    jsonBody.scoreboardRewards = {
      rewards: jsonBody.scoreboardRewards.rewards
        ? jsonBody.scoreboardRewards.rewards
        : (jsonBody.scoreboardRewards as any as LoyaltyProjectScoreboardReward[]).map(this.fixScoreboardReward),
      minTokenAmount: jsonBody.scoreboardRewards.minTokenAmount
        ? jsonBody.scoreboardRewards.minTokenAmount
        : (jsonBody.minTokenAmount as number),
    };
    jsonBody.luckyDrawRewards = {
      rewards: jsonBody.luckyDrawRewards ? jsonBody.luckyDrawRewards.rewards : [],
      minTokenAmount: jsonBody.luckyDrawRewards ? jsonBody.luckyDrawRewards.minTokenAmount : 0,
      eligibleUsersCount: 0,
      luckyDrawThreshold: 0,
    };

    if (jsonBody.minTokenAmount) delete jsonBody.minTokenAmount;

    return await repository.update(
      {
        id: project.id,
      },
      {
        body: jsonBody,
      },
    );
  }

  static async fixScoreboardRewards() {
    const repository: Repository<LoyaltyProject> = getRepository(LoyaltyProject);
    const all = await repository.find();

    await Promise.all(all.map(async (project) => this.fixScoreboardRewardsById(project.id)));
  }

  static fixScoreboardReward({
    id,
    startPlace,
    endPlace,
    whitelisting,
    tokenAmountRewards,
    tokens,
  }: LoyaltyProjectScoreboardReward | any) {
    return {
      id,
      startPlace,
      endPlace,
      whitelisting,
      tokens: (tokenAmountRewards || tokens)?.map(({ id, amount, token, reward }) => ({
        id,
        amount,
        token,
        reward,
      })),
    };
  }
}
