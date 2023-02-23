import { getRepository, In, Raw } from 'typeorm';
import { QuestProgress } from '../entity';

interface CreateQuestProgress {
  investorId: number;
  loyaltyProjectId: number;
}

class QuestProgressModel {
  getByInvestorIdAndProjectId(investorId: number, loyaltyProjectId: number) {
    return getRepository(QuestProgress).findOne({
      where: {
        investorId,
        loyaltyProjectId,
      },
    });
  }
  getByInvestorIdAndProjectIdWithRelations(investorId: number, loyaltyProjectId: number, relations: string[]) {
    return getRepository(QuestProgress).findOne({
      where: {
        investorId,
        loyaltyProjectId,
      },
      relations,
    });
  }
  getByInvestorIdWithRelations(investorId: number, relations: string[]) {
    return getRepository(QuestProgress).find({
      where: {
        investorId,
      },
      relations,
    });
  }

  getByQuestProgressId(questProgressId: number) {
    return getRepository(QuestProgress).findOne({
      where: {
        id: questProgressId,
      },
    });
  }

  getByProjectIdWithInvestorAndOrder(loyaltyProjectId: number) {
    return getRepository(QuestProgress).find({
      where: {
        loyaltyProjectId,
      },
      relations: [
        'investor',
        'questCompletedTasks',
        'questCompletedFulfilledTasks',
        'suggestions',
        'questCompletedTwitterUnlimitedTasks',
      ],
      order: {
        earnedPoints: 'DESC',
        updatedDate: 'ASC',
      },
    });
  }

  getCountAndGroupByProjectIds(loyaltyProjectIds: number[], days: number) {
    return getRepository(QuestProgress)
      .createQueryBuilder('questProgress')
      .select('questProgress.loyaltyProjectId')
      .addSelect('count(questProgress.id)')
      .where(`questProgress.loyaltyProjectId IN (${loyaltyProjectIds})`)
      .andWhere(`questProgress.createdDate > now() - interval '${days} DAYS'`)
      .groupBy('questProgress.loyaltyProjectId')
      .getRawMany();
  }

  getWithRelations() {
    return getRepository(QuestProgress)
      .createQueryBuilder('questProgress')
      .leftJoinAndSelect('questProgress.questCompletedTasks', 'questCompletedTasks')
      .leftJoinAndSelect('questProgress.questCompletedFulfilledTasks', 'questCompletedFulfilledTasks')
      .leftJoinAndSelect('questProgress.questCompletedTwitterUnlimitedTasks', 'questCompletedTwitterUnlimitedTasks')
      .getMany();
  }

  create(createQuestProgress: CreateQuestProgress) {
    const questProgress = getRepository(QuestProgress).create(createQuestProgress);
    return getRepository(QuestProgress).save(questProgress);
  }

  update(questProgress: QuestProgress) {
    return getRepository(QuestProgress).save(questProgress);
  }
}

export const questProgressModel = new QuestProgressModel();
