import { getRepository, Repository } from 'typeorm';
import { QuestProject } from '../../db/entity';

export class QuestProjectModel {
  constructor(private readonly questProject: Repository<QuestProject>) {}
  async incrementSortOrderForLoyaltyProjects(startValue: number, endValue: number) {
    for (let currSortOrder = endValue - 1; currSortOrder >= startValue; currSortOrder--) {
      await this.questProject.query(
        `
        UPDATE loyalty_project
        SET "sortOrder" = "sortOrder" + 1
        WHERE loyalty_project."sortOrder" = ${currSortOrder};
        `,
      );
    }
  }
  getActive() {
    return this.questProject
      .createQueryBuilder('questProject')
      .where('questProject.claimingEndAt <= now()')
      .andWhere('questProject.tokensAmount > 0')
      .andWhere('questProject.complited = :complited', { complited: false })
      .leftJoinAndSelect('questProject.questProgresses', 'qp')
      .orderBy('questProject.startAt', 'DESC')
      .getMany();
  }

  getById(id: number) {
    return this.questProject
      .createQueryBuilder('questProject')
      .leftJoinAndSelect('questProject.loyaltyTasks', 'loyaltyTasks')
      .leftJoinAndSelect('questProject.partnerProjects', 'partnerProjects')
      .leftJoinAndSelect('questProject.rewards', 'rewards')
      .leftJoinAndSelect('rewards.tokenAmountRewards', 'tokenAmountRewards')
      .where(`questProject.id = ${id}`)
      .getOne();
  }

  getByLinkTitle(linkTitle: string) {
    return this.questProject
      .createQueryBuilder('questProject')
      .leftJoinAndSelect('questProject.loyaltyTasks', 'loyaltyTasks')
      .leftJoinAndSelect('questProject.partnerProjects', 'partnerProjects')
      .leftJoinAndSelect('questProject.rewards', 'rewards')
      .leftJoinAndSelect('rewards.tokenAmountRewards', 'tokenAmountRewards')
      .leftJoinAndSelect('tokenAmountRewards.token', 'token')
      .where('questProject.linkTitle = :linkTitle', { linkTitle })
      .getOneOrFail();
  }

  getByLinkTitleShort(linkTitle: string) {
    return this.questProject
      .createQueryBuilder('questProject')
      .where('questProject.linkTitle = :linkTitle', { linkTitle })
      .getOneOrFail();
  }

  getBySortOrder(sortOrder: number) {
    return this.questProject
      .createQueryBuilder('questProject')
      .where('questProject.sortOrder = :sortOrder', { sortOrder })
      .getOne();
  }

  async incrementSortOrderForQuestProjects(startValue: number, endValue: number) {
    for (let currSortOrder = endValue - 1; currSortOrder >= startValue; currSortOrder--) {
      await this.questProject.query(
        `
        UPDATE loyalty_project
        SET "sortOrder" = "sortOrder" + 1
        WHERE loyalty_project."sortOrder" = ${currSortOrder};
        `,
      );
    }
  }

  getAll() {
    return this.questProject
      .createQueryBuilder('questProject')
      .leftJoinAndSelect('questProject.partnerProjects', 'partnerProjects')
      .leftJoinAndSelect('questProject.rewards', 'rewards')
      .leftJoinAndSelect('rewards.tokenAmountRewards', 'tokenAmountRewards')
      .leftJoinAndSelect('tokenAmountRewards.token', 'token')
      .orderBy('questProject.startAt', 'DESC')
      .getMany();
  }

  getAllFull() {
    return this.questProject
      .createQueryBuilder('questProject')
      .leftJoinAndSelect('questProject.loyaltyTasks', 'loyaltyTasks')
      .leftJoinAndSelect('questProject.partnerProjects', 'partnerProjects')
      .leftJoinAndSelect('questProject.rewards', 'rewards')
      .leftJoinAndSelect('rewards.tokenAmountRewards', 'tokenAmountRewards')
      .leftJoinAndSelect('tokenAmountRewards.token', 'token')
      .orderBy('questProject.startAt', 'DESC')
      .getMany();
  }

  create(questProject: QuestProject) {
    return this.questProject.save(questProject);
  }

  update(questProject: QuestProject) {
    return this.questProject.save(questProject);
  }

  delete(id: number) {
    return this.questProject.delete({
      id,
    });
  }
}

export const questProjectModel = new QuestProjectModel(getRepository(QuestProject));
