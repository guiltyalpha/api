import { getRepository } from 'typeorm';

import { LoyaltyTask, QuestProgress } from '../../db/entity';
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
}

export const loyaltyTaskModel = new LoyaltyTaskModel();
