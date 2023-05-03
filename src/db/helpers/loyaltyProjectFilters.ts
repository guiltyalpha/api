import { Brackets, SelectQueryBuilder, getRepository } from 'typeorm';
import { LoyaltyProject } from '../entity';
import {
  LoyaltyProjectCampaign,
  LoyaltyProjectRewards,
  LoyaltyProjectStatuses,
} from '../../server/types/interfaces/loyalty';

export const createBaseRequest = ({ searchTitle, visible }: { searchTitle?: string; visible: boolean }) =>
  getRepository(LoyaltyProject)
    .createQueryBuilder('loyaltyProject')
    .leftJoinAndSelect('loyaltyProject.partnerProjects', 'partnerProjects')
    .leftJoinAndSelect('loyaltyProject.rewards', 'rewards')
    .leftJoinAndSelect('rewards.tokenAmountRewards', 'tokenAmountRewards')
    .leftJoinAndSelect('tokenAmountRewards.token', 'token')
    .where('loyaltyProject.visible=:visible', { visible })
    .andWhere(`LOWER(loyaltyProject.title) LIKE '%' || LOWER(:searchTitle) || '%'`, {
      searchTitle: searchTitle || '',
    });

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
  if (trending) {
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
    [LoyaltyProjectRewards.Whitelist]: 'rewards.whitelisting = TRUE',
    [LoyaltyProjectRewards.NFT]: `LOWER(token.symbol) LIKE '%nft%'`,
    [LoyaltyProjectRewards.Token]: `(EXISTS(SELECT * FROM token WHERE id = tokenAmountRewards.tokenId) AND LOWER(token.symbol) NOT LIKE '%nft%' AND LOWER(token.symbol) NOT LIKE '%aq%')`,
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
    [LoyaltyProjectStatuses.Active]:
      '(loyaltyProject.startAt <= NOW() AND NOW() <= loyaltyProject.endAt AND NOT EXISTS(SELECT * FROM quest_progress WHERE "investorId" = :investorId AND "loyaltyProjectId" = loyaltyProject.id))',
    [LoyaltyProjectStatuses.Expired]: '(loyaltyProject.endAt <= NOW())',
    [LoyaltyProjectStatuses.Participating]: `(loyaltyProject.startAt <= NOW() AND NOW() <= loyaltyProject.endAt AND EXISTS(SELECT * FROM quest_progress WHERE "investorId" = :investorId AND "loyaltyProjectId" = loyaltyProject.id))`,
    [LoyaltyProjectStatuses.Soon]: '(loyaltyProject.startAt IS NULL OR loyaltyProject.startAt > NOW())',
  };

  if (status.length > 0) {
    request.andWhere(
      new Brackets((qb) => {
        status.forEach((statusOption) => qb.orWhere(statusQueries[statusOption], { investorId: investorId || null }));

        return qb;
      }),
    );
  }
};

export const getTotalCount = ({ request }: { request: SelectQueryBuilder<LoyaltyProject> }) => request.getCount();

export const paginate = ({ request, page }: { request: SelectQueryBuilder<LoyaltyProject>; page: number }) => {
  const PER_PAGE = 9;
  const skip = (page - 1) * PER_PAGE;

  request.take(PER_PAGE).skip(skip).orderBy('loyaltyProject.startAt', 'DESC');
};

export const getResult = ({ request }: { request: SelectQueryBuilder<LoyaltyProject> }) => request.getMany();
