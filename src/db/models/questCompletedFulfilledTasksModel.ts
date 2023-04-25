import { getRepository } from 'typeorm';
import { QuestProgress } from '../entity';

interface CreateQuestCompletedFulfilledTasksData {
  loyaltyTaskId: number;
  questProgressId: number;
  answer: string;
  completedAt?: Date;
}

class QuestCompletedFulfilledTasksModel {
  async create(createQuestCompletedFulfilledTask: CreateQuestCompletedFulfilledTasksData) {
    await getRepository(QuestProgress).update(
      {
        taskId: createQuestCompletedFulfilledTask.loyaltyTaskId,
      },
      {
        completedAt: createQuestCompletedFulfilledTask.completedAt || new Date(),
      },
    );
    return getRepository(QuestProgress).findOne({ taskId: createQuestCompletedFulfilledTask.loyaltyTaskId });
  }

  getByQuestProgressIdAndLoyaltyTaskId(questProgressId: number, loyaltyTaskId: number) {
    return getRepository(QuestProgress).findOne({
      where: {
        id: questProgressId,
        taskId: loyaltyTaskId,
      },
    });
  }
}

export const questCompletedFulfilledTasksModel = new QuestCompletedFulfilledTasksModel();
