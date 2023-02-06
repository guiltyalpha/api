import { getRepository } from 'typeorm';
import { QuestCompletedTwitterUnlimitedTasks } from '../entity';

interface CreateQuestCompletedTwitterUnlimitedTasks {
  loyaltyTaskId: number;
  questProgressId: number;
  tweetId: string;
  unlimitedEarnedPoints: number | null;
  unlimitedLikesCount: number | null;
  unlimitedReTweetsCount: number | null;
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

  getByQuestProgressIdAndLoyaltyTaskId(questProgressId: number, loyaltyTaskId: number) {
    return getRepository(QuestCompletedTwitterUnlimitedTasks).findOne({
      where: {
        questProgressId,
        loyaltyTaskId,
      },
    });
  }
}

export const questCompletedTwitterUnlimitedTasksModel = new QuestCompletedTwitterUnlimitedTasksModel();
