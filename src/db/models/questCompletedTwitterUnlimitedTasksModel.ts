import { getRepository } from 'typeorm';
import { QuestCompletedTwitterUnlimitedTasks } from '../entity';

interface CreateQuestCompletedTwitterUnlimitedTasks {
  loyaltyTaskId: number;
  questProgressId: number;
  tweetId: string;
  unlimitedEarnedPoints: number | null;
  unlimitedEndAt: Date | null;
}

class QuestCompletedTwitterUnlimitedTasksModel {
  create(createQuestCompletedTwitterUnlimitedTasks: CreateQuestCompletedTwitterUnlimitedTasks) {
    const questCompletedTwitterUnlimitedTasks = getRepository(QuestCompletedTwitterUnlimitedTasks).create({
      ...createQuestCompletedTwitterUnlimitedTasks,
      completedAt: new Date(),
    });
    return getRepository(QuestCompletedTwitterUnlimitedTasks).save(questCompletedTwitterUnlimitedTasks);
  }
}

export const questCompletedTwitterUnlimitedTasksModel = new QuestCompletedTwitterUnlimitedTasksModel();
