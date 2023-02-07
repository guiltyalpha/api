import { getRepository, Raw } from 'typeorm';
import { TweetStatsTypeEnum } from '../../shared/types/interfaces';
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

  getForChecking() {
    return getRepository(QuestCompletedTwitterUnlimitedTasks).find({
      where: {
        unlimitedEndAt: Raw((alias) => `${alias} > NOW()`),
      },
    });
  }

  getByQuestProgressIdAndLoyaltyTaskIdAndType(
    questProgressId: number,
    loyaltyTaskId: number,
    type: TweetStatsTypeEnum,
  ) {
    return getRepository(QuestCompletedTwitterUnlimitedTasks).findOne({
      where: {
        loyaltyTaskId,
        questProgressId,
        checkedTwitterUsersStatsHistory: {
          type,
        },
      },
      relations: ['checkedTwitterUsersStatsHistory', 'checkedTwitterUsersStatsHistory.checkedTwitterUsers'],
    });
  }

  update(questCompletedTwitterUnlimitedTasks: QuestCompletedTwitterUnlimitedTasks) {
    return getRepository(QuestCompletedTwitterUnlimitedTasks).save(questCompletedTwitterUnlimitedTasks);
  }
}

export const questCompletedTwitterUnlimitedTasksModel = new QuestCompletedTwitterUnlimitedTasksModel();
