import { getRepository, Repository } from 'typeorm';

import { User, QuestTask } from '../../db/entity';

export class QuestTaskModel {
  private readonly userRepository: Repository<User>;
  private readonly questTask: Repository<QuestTask>;
  constructor() {
    this.userRepository = getRepository(User);
    this.questTask = getRepository(QuestTask);
  }

  getByLoyaltyTaskId(loyaltyTaskId: number) {
    return this.questTask.findOne({
      where: { id: loyaltyTaskId },
    });
  }

  async getAllLoyaltyTasksByInvestorId(investorId: number) {
    const loyaltyProjects = await this.userRepository
      .createQueryBuilder('investor')
      .leftJoinAndSelect('userRepository.loyaltyProjectProgresses', 'loyaltyProjectProgresses')
      .where(`investor.id = ${investorId}`)
      .getOneOrFail();

    const loyaltyProjectIds = loyaltyProjects.loyaltyProjectProgresses.map((progress) => progress.questId);

    const allLoyaltyTasksByInvestorId = await this.questTask
      .createQueryBuilder('loyaltyTask')
      .andWhere(loyaltyProjectIds.length > 0 ? 'loyaltyTask.loyaltyProjectId IN (:...loyaltyProjectIds)' : '1=1', {
        loyaltyProjectIds,
      })
      .getMany();

    return allLoyaltyTasksByInvestorId;
  }
}

export const questTaskModel = new QuestTaskModel();
