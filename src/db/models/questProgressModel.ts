import { getRepository, In, MoreThanOrEqual, Not } from 'typeorm';
import { QuestProgress, TaskProgress } from '../entity';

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

  getByInviteCode(questInvitationCode: string) {
    return getRepository(QuestProgress).findOne({
      where: {
        questInvitationCode,
      },
    });
  }

  // getQuestProgressWithCheckinTwitterTasks() must return a QuestProgresses with QuestCompletedTwitterUnlimitedTasks which are not expired
  getQuestProgressWithCheckingTwitterTasks() {
    return getRepository(QuestProgress)
      .createQueryBuilder('questProgress')
      .leftJoinAndSelect('questProgress.questCompletedFulfilledTasks', 'fulfilledTasks')
      .leftJoinAndSelect('fulfilledTasks.loyaltyTask', 'fulfilledTaskLoyaltyTask')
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
      .addOrderBy('questProgress.lastCompletedAt', 'ASC');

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

  async getStatsByProjectIdAndInvestorId(loyaltyProjectId: number, investorId: number | undefined) {
    if (!investorId) {
      return { place: 0, earnedPoints: 0, wallet: '', scoreboard: [] };
    } else {
      const queryBuilder = getRepository(QuestProgress)
        .createQueryBuilder('questProgress')
        .where('questProgress.loyaltyProjectId = :projectId', { projectId: loyaltyProjectId })
        .leftJoinAndSelect('questProgress.investor', 'investor')
        .orderBy('questProgress.earnedPoints', 'DESC')
        .addOrderBy('questProgress.lastCompletedAt', 'ASC');

      const scoreboard = await queryBuilder.getMany();
      const rowIndex = scoreboard.findIndex((row) => row.investor.id === investorId);

      if (rowIndex < 0) {
        return { place: 0, earnedPoints: 0, wallet: '', scoreboard: [] };
      } else {
        return {
          place: rowIndex + 1,
          earnedPoints: scoreboard[rowIndex].earnedPoints,
          wallet: scoreboard[rowIndex].investor.walletUser?.address || '',
        };
      }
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

  async update(questProgress: QuestProgress) {
    const result = await getRepository(QuestProgress).save(questProgress);
    await questProgressModel.updateInviterQuest(result);
    return result;
  }

  async updateInviterQuest(questProgress: QuestProgress) {
    const questProgressReferral = await getRepository(QuestProgress).findOne({ id: questProgress.id });

    if (!questProgressReferral || !questProgressReferral.questInviterInvestorId) {
      return;
    }

    const inviterQuestProgress = await getRepository(QuestProgress).findOne({
      investorId: questProgressReferral.questInviterInvestorId,
      loyaltyProjectId: questProgressReferral.loyaltyProjectId,
    });

    const inviterTaskProgress = await getRepository(TaskProgress).findOne({
      where: {
        investorId: questProgressReferral.questInviterInvestorId,
        loyaltyProjectId: questProgressReferral.loyaltyProjectId,
        type: 'invite',
      },
    });

    if (!inviterQuestProgress || !inviterTaskProgress) {
      return;
    }

    const json: any = inviterTaskProgress.json;
    inviterQuestProgress.earnedPoints -= inviterTaskProgress.earnedPoints;
    const inviteTaskNewScore = Math.floor((questProgressReferral.earnedPoints / 100) * json.scorePercentage);
    inviterQuestProgress.earnedPoints += inviteTaskNewScore;
    inviterTaskProgress.earnedPoints = inviteTaskNewScore;

    await getRepository(QuestProgress).save(inviterQuestProgress);
    await getRepository(TaskProgress).save(inviterTaskProgress);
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

  async incrementEarnedPoints(id: number, points) {
    const oldValue = await getRepository(QuestProgress).findOne({ id });
    const computedPoints = oldValue!.earnedPoints + points;
    return await getRepository(QuestProgress).update(
      { id },
      {
        earnedPoints: computedPoints,
      },
    );
  }

  getQuestProgressByInvestorIdAndMinTokenAmountWithRandom(
    loyaltyProjectId: number,
    minTokenAmount: number,
    maxCount: number,
    excludedInvestorIds: number[],
  ) {
    return getRepository(QuestProgress).find({
      where: {
        loyaltyProjectId: loyaltyProjectId,
        earnedPoints: MoreThanOrEqual(minTokenAmount),
        investorId: Not(In(excludedInvestorIds)),
      },
      take: maxCount,
    });
  }

  async setEarnedPoints(id: number, earnedPoints) {
    return await getRepository(QuestProgress)
      .createQueryBuilder()
      .update(QuestProgress)
      .set({
        earnedPoints,
      })
      .where('id = :id', { id })
      .execute();
  }
}

export const questProgressModel = new QuestProgressModel();
