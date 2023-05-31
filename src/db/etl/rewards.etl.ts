import { getRepository } from 'typeorm';
import { LoyaltyProject } from '../entity';
import { Repository } from 'typeorm/repository/Repository';
import { LoyaltyProjectBody, LoyaltyProjectScoreboardReward } from '../types/interfaces/loyalty';

export class RewardsEtl {
  static async minTokenAmount(id) {
    const repository: Repository<LoyaltyProject> = getRepository(LoyaltyProject);
    const project = await repository.findOne({ id });

    if (!project) throw new Error(`Project with id: ${id} was not found`);

    const updatedJsonBody = project.body || {};

    updatedJsonBody.scoreboardRewards.minTokenAmount = project.tokensAmount;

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

    const updatedJsonBody = project.body as LoyaltyProjectBody;

    updatedJsonBody.scoreboardRewards = {
      minTokenAmount: updatedJsonBody.scoreboardRewards.minTokenAmount,
      rewards: (JSON.parse(JSON.stringify(project.rewards)) as LoyaltyProjectScoreboardReward[]).map((item) => item),
    };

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

  static async fixScoreboardRewards() {
    const repository: Repository<LoyaltyProject> = getRepository(LoyaltyProject);
    const all = await repository.find();

    await Promise.all(
      all.map(async (project) => {
        const jsonBody = project.body || {};
        jsonBody.scoreboardRewards.rewards = jsonBody.scoreboardRewards.rewards.map(this.fixScoreboardReward);
        return await repository.update(
          {
            id: project.id,
          },
          {
            body: jsonBody,
          },
        );
      }),
    );
  }

  static fixScoreboardReward({
    id,
    startPlace,
    endPlace,
    whitelisting,
    tokenAmountRewards,
    tokens,
  }: LoyaltyProjectScoreboardReward) {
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
