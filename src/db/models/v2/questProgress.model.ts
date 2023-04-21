import { getRepository, Repository } from 'typeorm';
import { QuestProgressEntity } from '../../entity/v2/QuestProgress.entity';

interface CreateQuestProgress {
  userId: number;
  questId: number;
}

export class QuestProgressModel {
  constructor(private readonly questProgress: Repository<QuestProgressEntity>) {}

  getByUserIdAndProjectId(userId: number, questId: number) {
    return this.questProgress.findOne({
      where: {
        userId,
        questId,
      },
    });
  }
  getByUserIdAndProjectIdWithRelations(userId: number, questId: number, relations: string[]) {
    return this.questProgress.findOne({
      where: {
        userId,
        questId,
      },
      relations,
    });
  }
  getByUserIdWithRelations(userId: number, relations: string[]) {
    return this.questProgress.find({
      where: {
        userId,
      },
      relations,
    });
  }

  getByQuestProgressId(questProgressId: number) {
    return this.questProgress.findOne({
      where: {
        id: questProgressId,
      },
    });
  }

  getByProjectIdWithUserAndOrder(questId: number) {
    return this.questProgress.find({
      where: {
        questId,
      },
      relations: [
        'user',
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

  async getByProjectIdWithUserAndOrderWithPagination(
    questId: number,
    page: number,
    pageSize: number,
    usePagination = true,
  ) {
    const queryBuilder = this.questProgress
      .createQueryBuilder('questProgress')
      .where('questProgress.questId = :projectId', { projectId: questId })
      .leftJoinAndSelect('questProgress.user', 'user')
      //TODO change below properties to JSON body
      .leftJoinAndSelect('questProgress.questCompletedTasks', 'questCompletedTasks')
      .leftJoinAndSelect('questProgress.questCompletedFulfilledTasks', 'questCompletedFulfilledTasks')
      .leftJoinAndSelect('questProgress.suggestions', 'suggestions')
      .leftJoinAndSelect('questProgress.questCompletedTwitterUnlimitedTasks', 'questCompletedTwitterUnlimitedTasks')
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

  getCountAndGroupByProjectIds(questIds: number[], days: number) {
    return this.questProgress
      .createQueryBuilder('questProgress')
      .select('questProgress.questId')
      .addSelect('count(questProgress.id)')
      .where(`questProgress.questId IN (${questIds})`)
      .andWhere(`questProgress.createdDate > now() - interval '${days} DAYS'`)
      .groupBy('questProgress.questId')
      .getRawMany();
  }

  getWithRelations() {
    return this.questProgress.createQueryBuilder('questProgress').getMany();
    // .leftJoinAndSelect('questProgress.questCompletedTasks', 'questCompletedTasks')
    // .leftJoinAndSelect('questProgress.questCompletedFulfilledTasks', 'questCompletedFulfilledTasks')
    // .leftJoinAndSelect('questProgress.questCompletedTwitterUnlimitedTasks', 'questCompletedTwitterUnlimitedTasks')
  }

  create(createQuestProgress: CreateQuestProgress) {
    const questProgress = this.questProgress.create(createQuestProgress);
    return this.questProgress.save(questProgress);
  }

  update(questProgress: QuestProgressEntity) {
    return this.questProgress.save(questProgress);
  }
}

export const questProgressModel = new QuestProgressModel(getRepository(QuestProgressEntity));
