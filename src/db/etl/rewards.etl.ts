import { getRepository } from 'typeorm';
import { LoyaltyProject } from '../entity';
import { Repository } from 'typeorm/repository/Repository';

export class RewardsEtl {
  static async minTokenAmount() {
    const repository: Repository<LoyaltyProject> = getRepository(LoyaltyProject);
    const allProjects = await repository.find();
    Promise.all(
      allProjects.map(async (project) => {
        const updatedJsonBody = project.body || {};

        updatedJsonBody.minTokenAmount = project.tokensAmount;

        await repository.update(
          { id: project.id },
          {
            body: updatedJsonBody,
          },
        );
      }),
    );
  }
}
