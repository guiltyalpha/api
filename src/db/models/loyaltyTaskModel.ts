import { getRepository } from 'typeorm';

import { Investor, LoyaltyTask } from '../../db/entity';

export class LoyaltyTaskModel {
  getByLoyaltyTaskId(loyaltyTaskId: number): Promise<LoyaltyTask | undefined> {
    return getRepository(LoyaltyTask).findOne({
      where: { id: loyaltyTaskId },
    });
  }

  async getAllLoyaltyTasksByInvestorId(investorId: number) {
    const loyaltyProjects = await getRepository(QuestProgress)
      .createQueryBuilder('QuestProgress')
      .select('DISTINCT QuestProgress.loyaltyProjectId', 'loyaltyProjectId')
      .where(`QuestProgress.investorId = ${investorId}`)
      .getRawMany();

    const loyaltyProjectIds = loyaltyProjects.map((progress) => progress.loyaltyProjectId);

    const allLoyaltyTasksByInvestorId = await getRepository(LoyaltyTask)
      .createQueryBuilder('loyaltyTask')
      .andWhere(loyaltyProjectIds.length > 0 ? 'loyaltyTask.loyaltyProjectId IN (:...loyaltyProjectIds)' : '1=1', {
        loyaltyProjectIds,
      })
      .getMany();

    return allLoyaltyTasksByInvestorId;
  }

  async create(loyaltyTask: LoyaltyTask) {
    return getRepository(LoyaltyTask).save(loyaltyTask);
  }

  async getById(id: number) {
    return getRepository(LoyaltyTask).findOne(id);
  }

  async update(loyaltyTask: LoyaltyTask) {
    return getRepository(LoyaltyTask).save(loyaltyTask);
  }

  async delete(id: LoyaltyTask['id']) {
    return getRepository(LoyaltyTask).delete({ id });
  }
}

export const loyaltyTaskModel = new LoyaltyTaskModel();
