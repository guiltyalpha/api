import { getRepository } from 'typeorm';
import { QuestCompletedFulfilledTasks, QuestCompletedTasks } from '../entity';

interface CreateQuestCompletedFulfilledTasksData {
  loyaltyTaskId: number;
  questProgressId: number;
  answer: string;
}

class QuestCompletedFulfilledTasksModel {
  create(createQuestCompletedFulfilledTask: CreateQuestCompletedFulfilledTasksData) {
    const questCompletedFulfilledTask = getRepository(QuestCompletedFulfilledTasks).create({
      ...createQuestCompletedFulfilledTask,
      completedAt: new Date(),
    });
    return getRepository(QuestCompletedTasks).save(questCompletedFulfilledTask);
  }
}

export const questCompletedFulfilledTasksModel = new QuestCompletedFulfilledTasksModel();
