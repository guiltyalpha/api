import { Brackets, getRepository } from 'typeorm';
import { LoyaltyProject } from '../../db/entity';
import {
  LoyaltyProjectCampaign,
  LoyaltyProjectFilterOptions,
  LoyaltyProjectRewards,
} from '../../server/types/interfaces/loyalty';
import { LoyaltyProjectStatuses } from '../../shared/types/interfaces/loyalty';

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
    searchTitle: string | undefined;
    trendingProjectIds: number[];
    investorId?: number;
  }) {
    const PER_PAGE = 9;
    const skip = (page - 1) * PER_PAGE;

    const request = getRepository(LoyaltyProject)
      .createQueryBuilder('loyaltyProject')
      .leftJoinAndSelect('loyaltyProject.partnerProjects', 'partnerProjects')
      .leftJoinAndSelect('loyaltyProject.rewards', 'rewards')
      .leftJoinAndSelect('rewards.tokenAmountRewards', 'tokenAmountRewards')
      .leftJoinAndSelect('tokenAmountRewards.token', 'token')
      .where('loyaltyProject.visible=:visible', { visible: filterOptions.visible })
      .andWhere(`LOWER(loyaltyProject.title) LIKE '%' || LOWER(:searchTitle) || '%'`, {
        searchTitle: searchTitle || '',
      });

    if (filterOptions.featured) {
      request.andWhere('loyaltyProject.featured=TRUE');
    }

    if (filterOptions.partner) {
      request.andWhere('partnerProjects.linkTitle = :partner', { partner: filterOptions.partner });
    }

    if (filterOptions.trending) {
      request.andWhere('loyaltyProject.id IN (:...trendingProjectIds)', {
        trendingProjectIds,
      });
    }

    const campaignQueries = {
      [LoyaltyProjectCampaign.Trending]: 'loyaltyProject.id IN (:...trendingProjectIds)',
      [LoyaltyProjectCampaign.Newest]: 'loyaltyProject.startAt > :minDate',
    };

    const campaignParams = {
      [LoyaltyProjectCampaign.Trending]: {
        trendingProjectIds,
      },
      [LoyaltyProjectCampaign.Newest]: {
        minDate: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
      },
    };

    if (filterOptions.campaign.length > 0) {
      request.andWhere(
        new Brackets((qb) => {
          filterOptions.campaign.forEach((campaignOption) =>
            qb.orWhere(campaignQueries[campaignOption], campaignParams[campaignOption]),
          );

          return qb;
        }),
      );
    }

    const rewardQueries = {
      [LoyaltyProjectRewards.Whitelist]: 'rewards.whitelisting = TRUE',
      [LoyaltyProjectRewards.NFT]: `LOWER(token.symbol) LIKE '%nft%'`,
      [LoyaltyProjectRewards.Token]: `(EXISTS(SELECT * FROM token WHERE id = tokenAmountRewards.tokenId) AND LOWER(token.symbol) NOT LIKE '%nft%' AND LOWER(token.symbol) NOT LIKE '%aq%')`,
    };

    if (filterOptions.reward.length > 0) {
      request.andWhere(
        new Brackets((qb) => {
          filterOptions.reward.forEach((rewardOption) => qb.orWhere(rewardQueries[rewardOption]));

          return qb;
        }),
      );
    }

    const statusQueries = {
      [LoyaltyProjectStatuses.Active]:
        '(loyaltyProject.startAt <= NOW() AND NOW() <= loyaltyProject.endAt AND NOT EXISTS(SELECT * FROM quest_progress WHERE "investorId" = :investorId AND "loyaltyProjectId" = loyaltyProject.id))',
      [LoyaltyProjectStatuses.Expired]: '(loyaltyProject.endAt <= NOW())',
      [LoyaltyProjectStatuses.Participating]: `(loyaltyProject.startAt <= NOW() AND NOW() <= loyaltyProject.endAt AND EXISTS(SELECT * FROM quest_progress WHERE "investorId" = :investorId AND "loyaltyProjectId" = loyaltyProject.id))`,
      [LoyaltyProjectStatuses.Soon]: '(loyaltyProject.startAt IS NULL OR loyaltyProject.startAt > NOW())',
    };

    if (filterOptions.status.length > 0) {
      request.andWhere(
        new Brackets((qb) => {
          filterOptions.status.forEach((statusOption) =>
            qb.orWhere(statusQueries[statusOption], { investorId: investorId || null }),
          );

          return qb;
        }),
      );
    }

    const total = await request.getCount();

    request.take(PER_PAGE).skip(skip).orderBy('loyaltyProject.startAt', 'DESC');

    const result = await request.getMany();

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
