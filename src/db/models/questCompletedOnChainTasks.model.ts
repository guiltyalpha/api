import { getRepository } from 'typeorm';
import { QuestCompletedOnChainTasks } from '../entity';

interface CreateQuestCompletedOnChainTasksData {
  loyaltyTaskId: number;
  questProgressId: number;
  wallet: string;
  amount: number;
  completedAt?: Date;
  investorId: number;
}

export class QuestCompletedOnChainTasksModel {
  create(data: CreateQuestCompletedOnChainTasksData) {
    const task = getRepository(QuestCompletedOnChainTasks).create({
      ...data,
      completedAt: data.completedAt || new Date(),
    });
    return getRepository(QuestCompletedOnChainTasks).save(task);
  }

  getByQuestProgressIdAndLoyaltyTaskId(questProgressId: number, loyaltyTaskId: number) {
    return getRepository(QuestCompletedOnChainTasks).findOne({
      where: {
        questProgressId,
        loyaltyTaskId,
      },
    });
  }
}

export const questCompletedOnChainTasksModel = new QuestCompletedOnChainTasksModel();
