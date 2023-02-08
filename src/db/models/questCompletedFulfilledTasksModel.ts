import { getRepository } from 'typeorm';
import { QuestCompletedFulfilledTasks } from '../entity';

interface CreateQuestCompletedFulfilledTasksData {
  loyaltyTaskId: number;
  questProgressId: number;
  answer: string;
  completedAt?: Date;
}

class QuestCompletedFulfilledTasksModel {
  create(createQuestCompletedFulfilledTask: CreateQuestCompletedFulfilledTasksData) {
    const questCompletedFulfilledTask = getRepository(QuestCompletedFulfilledTasks).create({
      ...createQuestCompletedFulfilledTask,
      completedAt: createQuestCompletedFulfilledTask.completedAt || new Date(),
    });
    return getRepository(QuestCompletedFulfilledTasks).save(questCompletedFulfilledTask);
  }

  getByQuestProgressIdAndLoyaltyTaskId(questProgressId: number, loyaltyTaskId: number) {
    return getRepository(QuestCompletedFulfilledTasks).findOne({
      where: {
        questProgressId,
        loyaltyTaskId,
      },
    });
  }
}

export const questCompletedFulfilledTasksModel = new QuestCompletedFulfilledTasksModel();
