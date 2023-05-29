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

    const project = await repository
      .createQueryBuilder('project')
      .leftJoinAndSelect('project.rewards', 'rewards')
      .leftJoinAndSelect('rewards.tokenAmountRewards', 'tokenAmountRewards')
      .leftJoinAndSelect('tokenAmountRewards.token', 'token')
      .where('project.id = :id', { id })
      .getOne();

    if (!project) throw new Error(`Project with id: ${id} was not found`);

    const updatedJsonBody = project.body || {};

    updatedJsonBody.scoreboardRewards = JSON.parse(JSON.stringify(project.rewards));

    return await repository
      .createQueryBuilder('p')
      .update(LoyaltyProject)
      .set({ body: updatedJsonBody })
      .where('id = :id', { id })
      .execute();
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
