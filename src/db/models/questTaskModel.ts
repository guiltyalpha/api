import { getRepository, Repository } from 'typeorm';

import { Investor, QuestTask } from '../../db/entity';

export class QuestTaskModel {
  constructor(private readonly investor: Repository<Investor>, private readonly questTask: Repository<QuestTask>) {}

  getByLoyaltyTaskId(loyaltyTaskId: number) {
    return this.questTask.findOne({
      where: { id: loyaltyTaskId },
    });
  }

  async getAllLoyaltyTasksByInvestorId(investorId: number) {
    const loyaltyProjects = await this.investor
      .createQueryBuilder('investor')
      .leftJoinAndSelect('investor.loyaltyProjectProgresses', 'loyaltyProjectProgresses')
      .where(`investor.id = ${investorId}`)
      .getOneOrFail();

    const loyaltyProjectIds = loyaltyProjects.loyaltyProjectProgresses.map((progress) => progress.loyaltyProjectId);

    const allLoyaltyTasksByInvestorId = await this.questTask
      .createQueryBuilder('loyaltyTask')
      .andWhere(loyaltyProjectIds.length > 0 ? 'loyaltyTask.loyaltyProjectId IN (:...loyaltyProjectIds)' : '1=1', {
        loyaltyProjectIds,
      })
      .getMany();

    return allLoyaltyTasksByInvestorId;
  }
}

export const questTaskModel = new QuestTaskModel(getRepository(Investor), getRepository(QuestTask));
