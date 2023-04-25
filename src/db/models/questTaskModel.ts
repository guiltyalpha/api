import { getRepository } from 'typeorm';

import { User, QuestTask } from '../../db/entity';

export class QuestTaskModel {
  getByLoyaltyTaskId(loyaltyTaskId: number) {
    return getRepository(QuestTask).findOne({
      where: { id: loyaltyTaskId },
    });
  }

  async getAllLoyaltyTasksByInvestorId(investorId: number) {
    const loyaltyProjects = await getRepository(User)
      .createQueryBuilder('investor')
      .leftJoinAndSelect('userRepository.loyaltyProjectProgresses', 'loyaltyProjectProgresses')
      .where(`investor.id = ${investorId}`)
      .getOneOrFail();

    const loyaltyProjectIds = loyaltyProjects.loyaltyProjectProgresses.map((progress) => progress.questId);

    const allLoyaltyTasksByInvestorId = await getRepository(QuestTask)
      .createQueryBuilder('loyaltyTask')
      .andWhere(loyaltyProjectIds.length > 0 ? 'loyaltyTask.loyaltyProjectId IN (:...loyaltyProjectIds)' : '1=1', {
        loyaltyProjectIds,
      })
      .getMany();

    return allLoyaltyTasksByInvestorId;
  }
}

export const questTaskModel = new QuestTaskModel();
