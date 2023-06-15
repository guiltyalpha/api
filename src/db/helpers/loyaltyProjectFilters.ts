import { Brackets, SelectQueryBuilder, getRepository } from 'typeorm';
import { LoyaltyProject } from '../entity';
import { LoyaltyProjectCampaign, LoyaltyProjectRewards, LoyaltyProjectStatuses } from '../types/interfaces/loyalty';

const STATUSES_QUERY = `(
  CASE
    WHEN (loyaltyProject.startAt IS NULL OR loyaltyProject.startAt > NOW()) THEN :soon
    WHEN (loyaltyProject.endAt <= NOW()) THEN :expired
    WHEN ((loyaltyProject.startAt <= NOW() AND NOW() <= loyaltyProject.endAt AND EXISTS(SELECT * FROM quest_progress WHERE "investorId" = :investorId AND "loyaltyProjectId" = loyaltyProject.id))) THEN :participating
    WHEN (loyaltyProject.startAt <= NOW() AND NOW() <= loyaltyProject.endAt AND NOT EXISTS(SELECT * FROM quest_progress WHERE "investorId" = :investorId AND "loyaltyProjectId" = loyaltyProject.id)) THEN :active
    ELSE :soon
  END
)`;

const getStatusesParams = (investorId?: number | null) => ({
  soon: LoyaltyProjectStatuses.Soon,
  expired: LoyaltyProjectStatuses.Expired,
  participating: LoyaltyProjectStatuses.Participating,
  active: LoyaltyProjectStatuses.Active,
  investorId: investorId || null,
});

const SORT_COEFFICIENT_QUERY = `(
  CASE
    WHEN (loyaltyProject.sortOrder IS NOT NULL) THEN 10000000000 + loyaltyProject.sortOrder
    WHEN (${STATUSES_QUERY} = :active OR ${STATUSES_QUERY} = :participating) THEN 20000000000 + (CASE WHEN (loyaltyProject.endAt IS NULL) THEN 0 ELSE (SELECT EXTRACT(EPOCH FROM loyaltyProject.endAt)) END) - (SELECT EXTRACT(EPOCH FROM NOW()))
    WHEN (${STATUSES_QUERY} = :soon AND loyaltyProject.startAt IS NOT NULL) THEN 30000000000 + (SELECT EXTRACT(EPOCH FROM loyaltyProject.startAt))
    WHEN (${STATUSES_QUERY} = :soon AND loyaltyProject.startAt IS NULL) THEN 40000000000 + loyaltyProject.id
    WHEN (${STATUSES_QUERY} = :expired) THEN 50000000000 - (SELECT EXTRACT(EPOCH FROM loyaltyProject.endAt))
    ELSE 50000000000
  END
)`;

export const createBaseRequest = ({ searchTitle }: { searchTitle?: string }) =>
  getRepository(LoyaltyProject)
    .createQueryBuilder('loyaltyProject')
    .leftJoinAndSelect('loyaltyProject.partnerProjects', 'partnerProjects')
    .where(
      `(LOWER(loyaltyProject.projectName) LIKE '%' || LOWER(:searchTitle) || '%' OR LOWER(loyaltyProject.title) LIKE '%' || LOWER(:searchTitle) || '%')`,
      {
        searchTitle: searchTitle || '',
      },
    );

export const filterVisible = ({
  request,
  visible,
}: {
  request: SelectQueryBuilder<LoyaltyProject>;
  visible: boolean;
}) => {
  if (visible) {
    request.andWhere('loyaltyProject.visible=TRUE');
  }
};

export const filterFeatured = ({
  request,
  featured,
}: {
  request: SelectQueryBuilder<LoyaltyProject>;
  featured: boolean;
}) => {
  if (featured) {
    request.andWhere('loyaltyProject.featured=TRUE');
  }
};

export const filterPartner = ({
  request,
  partner,
}: {
  request: SelectQueryBuilder<LoyaltyProject>;
  partner: string | null;
}) => {
  if (partner) {
    request.andWhere('partnerProjects.linkTitle = :partner', { partner: partner });
  }
};

export const filterTrending = ({
  request,
  trendingProjectIds,
  trending,
}: {
  request: SelectQueryBuilder<LoyaltyProject>;
  trendingProjectIds: number[];
  trending: boolean;
}) => {
  if (trending && trendingProjectIds.length) {
    request.andWhere('loyaltyProject.id IN (:...trendingProjectIds)', {
      trendingProjectIds,
    });
  }
};

export const filterCampaign = ({
  request,
  trendingProjectIds,
  campaign,
}: {
  request: SelectQueryBuilder<LoyaltyProject>;
  trendingProjectIds: number[];
  campaign: LoyaltyProjectCampaign[];
}) => {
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

  if (campaign.length > 0) {
    request.andWhere(
      new Brackets((qb) => {
        campaign.forEach((campaignOption) =>
          qb.orWhere(campaignQueries[campaignOption], campaignParams[campaignOption]),
        );

        return qb;
      }),
    );
  }
};

export const filterReward = ({
  request,
  reward,
}: {
  request: SelectQueryBuilder<LoyaltyProject>;
  reward: LoyaltyProjectRewards[];
}) => {
  const rewardQueries = {
    [LoyaltyProjectRewards.Whitelist]: `("loyaltyProject".body->'scoreboardRewards'->'rewards' @> '${JSON.stringify([
      { whitelisting: true },
    ])}'::jsonb)`,
    [LoyaltyProjectRewards.NFT]: `(LOWER("loyaltyProject".body->'scoreboardRewards'->>'rewards') LIKE '%nft%')`,
    [LoyaltyProjectRewards.Token]: `
    ("loyaltyProject".body->'scoreboardRewards'->>'rewards' LIKE '%tokens%'
    AND LOWER("loyaltyProject".body->'scoreboardRewards'->>'rewards') NOT LIKE '%nft%'
    AND LOWER("loyaltyProject".body->'scoreboardRewards'->>'rewards') NOT LIKE '%aq%')`,
  };

  if (reward.length > 0) {
    request.andWhere(
      new Brackets((qb) => {
        reward.forEach((rewardOption) => qb.orWhere(rewardQueries[rewardOption]));

        return qb;
      }),
    );
  }
};

export const filterStatus = ({
  request,
  status,
  investorId,
}: {
  request: SelectQueryBuilder<LoyaltyProject>;
  status: LoyaltyProjectStatuses[];
  investorId: number | null;
}) => {
  const statusQueries = {
    [LoyaltyProjectStatuses.Active]: `(${STATUSES_QUERY} = :active)`,
    [LoyaltyProjectStatuses.Expired]: `(${STATUSES_QUERY} = :expired)`,
    [LoyaltyProjectStatuses.Participating]: `(${STATUSES_QUERY} = :participating)`,
    [LoyaltyProjectStatuses.Soon]: `(${STATUSES_QUERY} = :soon)`,
  };

  if (status.length > 0) {
    request.andWhere(
      new Brackets((qb) => {
        status.forEach((statusOption) => qb.orWhere(statusQueries[statusOption], getStatusesParams(investorId)));

        return qb;
      }),
    );
  }
};

export const getTotalCount = ({ request }: { request: SelectQueryBuilder<LoyaltyProject> }) => request.getCount();

export const sort = ({
  request,
  investorId,
}: {
  request: SelectQueryBuilder<LoyaltyProject>;
  investorId: number | null;
}) => {
  request
    .setParameters(getStatusesParams(investorId))
    .addSelect(SORT_COEFFICIENT_QUERY, 'custom_sort_order')
    .orderBy('custom_sort_order', 'ASC');
};

export const paginate = ({
  request,
  page,
  paginate,
}: {
  request: SelectQueryBuilder<LoyaltyProject>;
  page: number;
  paginate?: boolean;
}) => {
  if (!paginate) return;
  const PER_PAGE = 9;
  const skip = (page - 1) * PER_PAGE;

  request.take(PER_PAGE).skip(skip);
};

export const getResult = ({ request }: { request: SelectQueryBuilder<LoyaltyProject> }) => {
  return request.getMany();
};
