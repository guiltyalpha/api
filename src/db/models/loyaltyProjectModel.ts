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
import { LoyaltyProjectFilterOptions } from '../types/interfaces/loyalty';

class LoyaltyProjectModel {
  getActive() {
    return getRepository(LoyaltyProject)
      .createQueryBuilder('loyaltyProject')
      .where('loyaltyProject.claimingEndAt <= now()')
      .andWhere('loyaltyProject.tokensAmount > 0')
      .andWhere('loyaltyProject.complited = :complited', { complited: false })
      .leftJoinAndSelect('loyaltyProject.questProgresses', 'qp')
      .orderBy('loyaltyProject.startAt', 'DESC')
      .getMany();
  }

  getById(id: number) {
    return getRepository(LoyaltyProject)
      .createQueryBuilder('loyaltyProject')
      .leftJoinAndSelect('loyaltyProject.loyaltyTasks', 'loyaltyTasks')
      .leftJoinAndSelect('loyaltyProject.partnerProjects', 'partnerProjects')
      .leftJoinAndSelect('loyaltyProject.rewards', 'rewards')
      .leftJoinAndSelect('rewards.tokenAmountRewards', 'tokenAmountRewards')
      .where(`loyaltyProject.id = ${id}`)
      .getOne();
  }

  getByLinkTitle(linkTitle: string) {
    return getRepository(LoyaltyProject)
      .createQueryBuilder('loyaltyProject')
      .leftJoinAndSelect('loyaltyProject.loyaltyTasks', 'loyaltyTasks')
      .leftJoinAndSelect('loyaltyProject.partnerProjects', 'partnerProjects')
      .leftJoinAndSelect('loyaltyProject.rewards', 'rewards')
      .leftJoinAndSelect('rewards.tokenAmountRewards', 'tokenAmountRewards')
      .leftJoinAndSelect('tokenAmountRewards.token', 'token')
      .where('loyaltyProject.linkTitle = :linkTitle', { linkTitle })
      .getOneOrFail();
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
      .leftJoinAndSelect('loyaltyProject.rewards', 'rewards')
      .leftJoinAndSelect('rewards.tokenAmountRewards', 'tokenAmountRewards')
      .leftJoinAndSelect('tokenAmountRewards.token', 'token')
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
      .leftJoinAndSelect('loyaltyProject.rewards', 'rewards')
      .leftJoinAndSelect('rewards.tokenAmountRewards', 'tokenAmountRewards')
      .leftJoinAndSelect('tokenAmountRewards.token', 'token')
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
}

export const loyaltyProjectModel = new LoyaltyProjectModel();
