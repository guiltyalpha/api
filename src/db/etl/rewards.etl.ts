import { getRepository } from 'typeorm';
import { LoyaltyProject } from '../entity';
import { Repository } from 'typeorm/repository/Repository';

export class RewardsEtl {
  static async minTokenAmount(id) {
    const repository: Repository<LoyaltyProject> = getRepository(LoyaltyProject);
    const project = await repository.findOne({ id });

    if (!project) throw new Error(`Project with id: ${id} was not found`);

    const updatedJsonBody = project.body || {};

    if (updatedJsonBody.minTokenAmount) return project;

    updatedJsonBody.minTokenAmount = project.tokensAmount;

    return await repository.update(
      { id: project.id },
      {
        body: updatedJsonBody,
      },
    );
  }

  static async scoreboardRewards(id: number) {
    const repository: Repository<LoyaltyProject> = getRepository(LoyaltyProject);

    const project = await repository.findOne({
      where: {
        id,
      },
      join: {
        alias: 'p',
        leftJoinAndSelect: {
          rewards: 'p.rewards',
          tokenAmountRewards: 'rewards.tokenAmountRewards',
          token: 'tokenAmountRewards.token',
        },
      },
    });

    if (!project) throw new Error(`Project with id: ${id} was not found`);

    const updatedJsonBody = project.body || {};

    updatedJsonBody.scoreboardRewards = project.rewards;

    return await repository.update(
      { id: project.id },
      {
        body: updatedJsonBody,
      },
    );
  }

  static async migrateAllMinTokenAmount() {
    const repository: Repository<LoyaltyProject> = getRepository(LoyaltyProject);
    const all = await repository.find();
    return await Promise.all(all.map(async (project) => await RewardsEtl.minTokenAmount(project.id)));
  }

  static async migrateAllScoreboardRewards() {
    const repository: Repository<LoyaltyProject> = getRepository(LoyaltyProject);
    const all = await repository.find();
    return await Promise.all(all.map(async (project) => await RewardsEtl.scoreboardRewards(project.id)));
  }
}
