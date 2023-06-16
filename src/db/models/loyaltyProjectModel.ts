import { getRepository } from 'typeorm';
import { LoyaltyProject } from '../../db/entity';
import {
  createBaseRequest,
  filterCampaign,
  filterFeatured,
  filterPartner,
  filterReward,
  filterStatus,
  filterTrending,
  filterVisible,
  getResult,
  getTotalCount,
  paginate,
  sort,
} from '../helpers/loyaltyProjectFilters';
import { LoyaltyProjectFilterOptions, QuestType } from '../types/interfaces/loyalty';

class LoyaltyProjectModel {
  getCompleted() {
    return (
      getRepository(LoyaltyProject)
        .createQueryBuilder('loyaltyProject')
        // .where('loyaltyProject.claimingEndAt <= now()')
        // .andWhere('COALESCE(loyaltyProject.body -> "scoreboardRewards" ->> "minTokensAmount", 0) > 0')
        .where('loyaltyProject.endAt <= now()')
        .andWhere('loyaltyProject.completed = :completed', { completed: false })
        .getMany()
    );
  }

  getById(id: number) {
    return getRepository(LoyaltyProject)
      .createQueryBuilder('loyaltyProject')
      .leftJoinAndSelect('loyaltyProject.loyaltyTasks', 'loyaltyTasks')
      .leftJoinAndSelect('loyaltyProject.partnerProjects', 'partnerProjects')
      .where(`loyaltyProject.id = ${id}`)
      .getOne();
  }

  getByLinkTitle(linkTitle: string, joinQuestProgresses?: boolean) {
    const query = getRepository(LoyaltyProject)
      .createQueryBuilder('loyaltyProject')
      .leftJoinAndSelect('loyaltyProject.loyaltyTasks', 'loyaltyTasks')
      .leftJoinAndSelect('loyaltyProject.partnerProjects', 'partnerProjects');

    if (joinQuestProgresses) {
      query.leftJoinAndSelect('loyaltyProject.questProgresses', 'questProgresses');
    }

    return query.where('loyaltyProject.linkTitle = :linkTitle', { linkTitle }).getOneOrFail();
  }

  getByLinkTitleShort(linkTitle: string) {
    return getRepository(LoyaltyProject)
      .createQueryBuilder('loyaltyProject')
      .where('loyaltyProject.linkTitle = :linkTitle', { linkTitle })
      .getOneOrFail();
  }

  getBySortOrder(sortOrder: number) {
    return getRepository(LoyaltyProject)
      .createQueryBuilder('loyaltyProject')
      .where('loyaltyProject.sortOrder = :sortOrder', { sortOrder })
      .getOne();
  }

  async incrementSortOrderForLoyaltyProjects(startValue: number, endValue: number) {
    for (let currSortOrder = endValue - 1; currSortOrder >= startValue; currSortOrder--) {
      await getRepository(LoyaltyProject).query(
        `
        UPDATE loyalty_project
        SET "sortOrder" = "sortOrder" + 1
        WHERE loyalty_project."sortOrder" = ${currSortOrder};
        `,
      );
    }
  }

  getAll() {
    return getRepository(LoyaltyProject)
      .createQueryBuilder('loyaltyProject')
      .leftJoinAndSelect('loyaltyProject.partnerProjects', 'partnerProjects')
      .orderBy('loyaltyProject.startAt', 'DESC')
      .getMany();
  }

  async getAllFiltered({
    filterOptions,
    page,
    searchTitle,
    trendingProjectIds,
    investorId,
  }: {
    filterOptions: LoyaltyProjectFilterOptions;
    page: number;
    searchTitle?: string;
    trendingProjectIds: number[];
    investorId?: number;
  }) {
    const request = createBaseRequest({ searchTitle });

    filterVisible({ request, visible: filterOptions.visible });

    filterFeatured({ request, featured: filterOptions.featured });

    filterPartner({ request, partner: filterOptions.partner });

    filterTrending({ request, trendingProjectIds, trending: filterOptions.trending });

    filterCampaign({ request, trendingProjectIds, campaign: filterOptions.campaign });

    filterReward({ request, reward: filterOptions.reward });

    filterStatus({ request, status: filterOptions.status, investorId: investorId || null });

    const total = await getTotalCount({ request });

    sort({ request, investorId: investorId || null });

    paginate({ request, page, paginate: filterOptions.paginate });

    const result = await getResult({ request });

    return { result, total };
  }

  getAllFull() {
    return getRepository(LoyaltyProject)
      .createQueryBuilder('loyaltyProject')
      .leftJoinAndSelect('loyaltyProject.loyaltyTasks', 'loyaltyTasks')
      .leftJoinAndSelect('loyaltyProject.partnerProjects', 'partnerProjects')
      .orderBy('loyaltyProject.startAt', 'DESC')
      .getMany();
  }

  create(loyaltyProject: LoyaltyProject) {
    return getRepository(LoyaltyProject).save(loyaltyProject);
  }

  update(loyaltyProject: LoyaltyProject) {
    return getRepository(LoyaltyProject).save(loyaltyProject);
  }

  delete(id: number) {
    return getRepository(LoyaltyProject).delete({
      id,
    });
  }

  getProjectsByType(projectType: QuestType) {
    return getRepository(LoyaltyProject).find({
      where: {
        projectType,
      },
    });
  }

  setCompleted(loyaltyProjectId: number) {
    return getRepository(LoyaltyProject).update(
      {
        id: loyaltyProjectId,
      },
      {
        completed: true,
      },
    );
  }
}

export const loyaltyProjectModel = new LoyaltyProjectModel();
