import { getRepository, In, Raw } from 'typeorm';
import { TweetStatsTypeEnum } from '../types/interfaces';
import { QuestCompletedTwitterUnlimitedTasks } from '../entity';

interface CreateQuestCompletedTwitterUnlimitedTasks {
  loyaltyTaskId: number;
  questProgressId: number;
  tweetId: string;
  investorId: number;
  unlimitedEarnedPoints: number | null;
  unlimitedLikesCount: number | null;
  unlimitedReTweetsCount: number | null;
  unlimitedEndAt: Date | null;
  completedAt?: Date;
}

class QuestCompletedTwitterUnlimitedTasksModel {
  create(createQuestCompletedTwitterUnlimitedTasks: CreateQuestCompletedTwitterUnlimitedTasks) {
    const questCompletedTwitterUnlimitedTasks = getRepository(QuestCompletedTwitterUnlimitedTasks).create({
      ...createQuestCompletedTwitterUnlimitedTasks,
      completedAt: createQuestCompletedTwitterUnlimitedTasks.completedAt || new Date(),
    });
    return getRepository(QuestCompletedTwitterUnlimitedTasks).save(questCompletedTwitterUnlimitedTasks);
  }

  getByQuestProgressIdAndLoyaltyTaskId(questProgressId: number, loyaltyTaskId: number) {
    return getRepository(QuestCompletedTwitterUnlimitedTasks).findOne({
      where: {
        questProgressId: questProgressId,
        loyaltyTaskId,
      },
    });
  }

  getByQuestCompletedUnlimitedTaskIdAndLoyaltyTaskId(questCompletedTwitterTaskId: number, loyaltyTaskId: number) {
    return getRepository(QuestCompletedTwitterUnlimitedTasks).findOne({
      where: {
        id: questCompletedTwitterTaskId,
        loyaltyTaskId,
      },
    });
  }

  getByLoyaltyTaskIds(loyaltyTaskIds: number[]) {
    return getRepository(QuestCompletedTwitterUnlimitedTasks).find({
      where: {
        loyaltyTaskId: In(loyaltyTaskIds),
      },
    });
  }

  getByInvestorId(investorId: number) {
    return getRepository(QuestCompletedTwitterUnlimitedTasks).find({
      where: {
        investorId,
      },
    });
  }

  getOneByLoyaltyTaskId(loyaltyTaskId: number, investorId: number) {
    return getRepository(QuestCompletedTwitterUnlimitedTasks).findOne({
      where: {
        loyaltyTaskId,
        investorId,
      },
    });
  }

  deleteOneById(id: number) {
    return getRepository(QuestCompletedTwitterUnlimitedTasks).delete({ id });
  }

  getForChecking() {
    return getRepository(QuestCompletedTwitterUnlimitedTasks).find({
      where: {
        unlimitedEndAt: Raw((alias) => `${alias} > NOW()`),
      },
      relations: ['loyaltyTask'],
    });
  }

  getEnded() {
    return getRepository(QuestCompletedTwitterUnlimitedTasks).find({
      where: {
        unlimitedEndAt: Raw((alias) => `NOW() > ${alias} AND ${alias} > NOW() - interval '1 minute'`),
      },
      relations: ['loyaltyTask'],
    });
  }

  async getByQuestProgressIdAndLoyaltyTaskIdAndType(
    questCompletedUnlimitedTaskId: number,
    loyaltyTaskId: number,
    type: TweetStatsTypeEnum,
  ) {
    const record = await getRepository(QuestCompletedTwitterUnlimitedTasks).findOne({
      where: {
        loyaltyTaskId,
        id: questCompletedUnlimitedTaskId,
      },
      relations: ['checkedTwitterUsersStatsHistory', 'checkedTwitterUsersStatsHistory.checkedTwitterUsers'],
    });

    if (!record) return undefined;

    record.checkedTwitterUsersStatsHistory =
      record?.checkedTwitterUsersStatsHistory?.filter((historyRecord) => historyRecord.type === type) || [];

    return record;
  }

  update(questCompletedTwitterUnlimitedTasks: QuestCompletedTwitterUnlimitedTasks) {
    return getRepository(QuestCompletedTwitterUnlimitedTasks).save(questCompletedTwitterUnlimitedTasks);
  }
  updateMany(questCompletedTwitterUnlimitedTasks: QuestCompletedTwitterUnlimitedTasks[]) {
    return getRepository(QuestCompletedTwitterUnlimitedTasks).save(questCompletedTwitterUnlimitedTasks);
  }

  async patch(tweetId, loyaltyTaskId, investorId, propertiesToUpdate) {
    const { affected } = await getRepository(QuestCompletedTwitterUnlimitedTasks)
      .createQueryBuilder()
      .update(QuestCompletedTwitterUnlimitedTasks)
      .set(propertiesToUpdate)
      .where('tweetId = :tweetId', { tweetId })
      .andWhere('loyaltyTaskId = :loyaltyTaskId', { loyaltyTaskId })
      .andWhere('investorId = :investorId', { investorId })
      .execute();

    if (affected === 0) {
      return null;
    }

    const updatedEntity = await getRepository(QuestCompletedTwitterUnlimitedTasks).findOne({
      where: { tweetId, loyaltyTaskId, investorId },
    });
    return updatedEntity;
  }
}

export const questCompletedTwitterUnlimitedTasksModel = new QuestCompletedTwitterUnlimitedTasksModel();
