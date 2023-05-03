import { getRepository, In, Raw } from 'typeorm';
import { QuestProgress } from '../entity';
import {
  PersonalisedQuestScoreboard,
  QuestScoreboardRow,
  StickyMenuInvestorInfo,
} from '../../server/types/interfaces/loyalty';

interface CreateQuestProgress {
  investorId: number;
  loyaltyProjectId: number;
}

export class QuestProgressModel {
  getByInvestorIdAndProjectId(investorId: number, loyaltyProjectId: number) {
    return getRepository(QuestProgress).findOne({
      where: {
        investorId,
        loyaltyProjectId,
      },
    });
  }
  getByInvestorIdAndProjectIdWithRelations(investorId: number, loyaltyProjectId: number, relations: string[]) {
    return getRepository(QuestProgress).findOne({
      where: {
        investorId,
        loyaltyProjectId,
      },
      relations,
    });
  }
  getByInvestorIdWithRelations(investorId: number, relations: string[]) {
    return getRepository(QuestProgress).find({
      where: {
        investorId,
      },
      relations,
    });
  }

  getByQuestProgressId(questProgressId: number) {
    return getRepository(QuestProgress).findOne({
      where: {
        id: questProgressId,
      },
    });
  }

  // getQuestProgressWithCheckinTwitterTasks() must return a QuestProgresses with QuestCompletedTwitterUnlimitedTasks which are not expired
  getQuestProgressWithCheckingTwitterTasks() {
    return getRepository(QuestProgress)
      .createQueryBuilder('questProgress')
      .leftJoinAndSelect('questProgress.questCompletedTwitterUnlimitedTasks', 'twitterTasks')
      .leftJoinAndSelect('twitterTasks.loyaltyTask', 'twitterTaskLoyaltyTask')
      .leftJoinAndSelect('questProgress.questCompletedTasks', 'questCompletedTasks')
      .leftJoinAndSelect('questCompletedTasks.loyaltyTask', 'loyaltyTask')
      .where('twitterTasks.unlimitedEndAt > NOW()')
      .getMany();
  }

  getByProjectIdWithInvestorAndOrder(loyaltyProjectId: number) {
    return getRepository(QuestProgress).find({
      where: {
        loyaltyProjectId,
      },
      relations: [
        'investor',
        'questCompletedTasks',
        'questCompletedFulfilledTasks',
        'suggestions',
        'questCompletedTwitterUnlimitedTasks',
      ],
      order: {
        earnedPoints: 'DESC',
        updatedDate: 'ASC',
      },
    });
  }

  async getByProjectIdWithInvestorAndOrderWithPagination(
    loyaltyProjectId: number,
    page: number,
    pageSize: number,
    usePagination = true,
  ) {
    const queryBuilder = getRepository(QuestProgress)
      .createQueryBuilder('questProgress')
      .where('questProgress.loyaltyProjectId = :projectId', { projectId: loyaltyProjectId })
      .leftJoinAndSelect('questProgress.investor', 'investor')
      .orderBy('questProgress.earnedPoints', 'DESC')
      .addOrderBy('questProgress.updatedDate', 'ASC');

    if (usePagination) {
      const skip = (page - 1) * pageSize;
      const take = pageSize;
      const [results, total] = await queryBuilder.skip(skip).take(take).getManyAndCount();

      return {
        results,
        total,
        page,
        pageSize,
        pageCount: Math.ceil(total / pageSize),
      };
    } else {
      const results = await queryBuilder.getMany();
      const total = results.length;

      return {
        results,
        total,
      };
    }
  }

  async getStatsByProjectIdAndInvestorId(
    loyaltyProjectId: number,
    investorId: number | undefined,
  ): Promise<PersonalisedQuestScoreboard> {
    if (!investorId) {
      return {
        wallet: '',
        earnedPoints: 0,
        place: 0,
        scoreboard: [],
      };
    }

    const queryBuilder = getRepository(QuestProgress)
      .createQueryBuilder('questProgress')
      .where('questProgress.loyaltyProjectId = :projectId', { projectId: loyaltyProjectId })
      .leftJoinAndSelect('questProgress.investor', 'investor')
      .orderBy('questProgress.earnedPoints', 'DESC')
      .addOrderBy('questProgress.lastCompletedAt', 'ASC')
      .select(['questProgress.pointsEarned', 'investor.wallet', 'investor.id']);

    const scoreboard = await queryBuilder.getMany();
    const rowIndex = scoreboard.findIndex((row) => row.investor.id === investorId);

    if (rowIndex < 0) {
      return {
        place: 0,
        earnedPoints: 0,
        wallet: '',
        scoreboard: [],
      };
    } else {
      const preparedScoreboard: QuestScoreboardRow[] = [];
      for (const [index, row] of scoreboard.entries()) {
        preparedScoreboard.push({
          place: index + 1,
          earnedPoints: row.earnedPoints,
          wallet: row.investor.wallet || '',
        });

        if (row.investor.id === investorId) {
          break;
        }
      }

      return {
        place: rowIndex + 1,
        earnedPoints: scoreboard[rowIndex].earnedPoints,
        wallet: scoreboard[rowIndex].investor.wallet || '',
        scoreboard: preparedScoreboard,
      };
    }
  }

  getCountAndGroupByProjectIds(loyaltyProjectIds: number[], days: number) {
    return getRepository(QuestProgress)
      .createQueryBuilder('questProgress')
      .select('questProgress.loyaltyProjectId')
      .addSelect('count(questProgress.id)')
      .where(`questProgress.loyaltyProjectId IN (${loyaltyProjectIds})`)
      .andWhere(`questProgress.createdDate > now() - interval '${days} DAYS'`)
      .groupBy('questProgress.loyaltyProjectId')
      .getRawMany();
  }

  getWithRelations() {
    return getRepository(QuestProgress)
      .createQueryBuilder('questProgress')
      .leftJoinAndSelect('questProgress.questCompletedTasks', 'questCompletedTasks')
      .leftJoinAndSelect('questProgress.questCompletedFulfilledTasks', 'questCompletedFulfilledTasks')
      .leftJoinAndSelect('questProgress.questCompletedTwitterUnlimitedTasks', 'questCompletedTwitterUnlimitedTasks')
      .getMany();
  }

  create(createQuestProgress: CreateQuestProgress) {
    const questProgress = getRepository(QuestProgress).create(createQuestProgress);
    return getRepository(QuestProgress).save(questProgress);
  }

  update(questProgress: QuestProgress) {
    return getRepository(QuestProgress).save(questProgress);
  }

  async decrementEarnedPoints(id: number, points) {
    const oldValue = await getRepository(QuestProgress).findOne({ id });
    const computedPoints = oldValue!.earnedPoints - points >= 0 ? oldValue!.earnedPoints - points : 0;
    return await getRepository(QuestProgress).update(
      { id },
      {
        earnedPoints: oldValue!.earnedPoints >= 0 ? computedPoints : oldValue?.earnedPoints,
      },
    );
  }
}

export const questProgressModel = new QuestProgressModel();
