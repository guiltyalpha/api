import { getRepository } from 'typeorm';
import { QuestCompletedTasks } from '../entity';

interface CreateQuestCompletedTask {
  loyaltyTaskId: number;
  questProgressId: number;
}

class QuestCompletedTasksModel {
  create(createQuestCompletedTask: CreateQuestCompletedTask) {
    const questCompletedTask = getRepository(QuestCompletedTasks).create({
      ...createQuestCompletedTask,
      completedAt: new Date(),
    });
    return getRepository(QuestCompletedTasks).save(questCompletedTask);
  }

  getByQuestProgressIdAndLoyaltyTaskId(questProgressId: number, loyaltyTaskId: number) {
    return getRepository(QuestCompletedTasks).findOne({
      where: {
        questProgressId,
        loyaltyTaskId,
      },
    });
  }
}

export const questCompletedTasksModel = new QuestCompletedTasksModel();
