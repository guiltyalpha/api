import { getRepository } from 'typeorm';
import { QuestCompletedTasks } from '../entity';

interface CreateQuestCompletedTask {
  loyaltyTaskId: number;
  questProgressId: number;
  investorId: number;
  completedAt?: Date;
}

class QuestCompletedTasksModel {
  create(createQuestCompletedTask: CreateQuestCompletedTask) {
    const questCompletedTask = getRepository(QuestCompletedTasks).create({
      ...createQuestCompletedTask,
      completedAt: createQuestCompletedTask.completedAt || new Date(),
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

  delete(id: number) {
    return getRepository(QuestCompletedTasks).delete({ id });
  }

  getByInvestorId(investorId: number) {
    return getRepository(QuestCompletedTasks).find({
      where: {
        investorId,
      },
      relations: ['loyaltyTask'],
    });
  }
}

export const questCompletedTasksModel = new QuestCompletedTasksModel();
