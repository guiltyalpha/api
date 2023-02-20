import { trendingLoyaltyProjectsModel } from '../../../db/models/tradingLoyaltyProjectsModel';
import {
  GetLoyaltyProjectShort,
  LoyaltyProjectRewards,
  LoyaltyProjectStatuses,
  LoyaltyProjectTrending,
} from '../../../shared/types/interfaces/loyalty';

export const filterTrendingProjects = async (
  projects: GetLoyaltyProjectShort[],
  filterType: LoyaltyProjectTrending,
) => {
  if (filterType === LoyaltyProjectTrending.Trending) {
    const trendingProjectIds = await trendingLoyaltyProjectsModel.getProjectIds();
    return projects.filter(
      (aProject) => aProject.status === LoyaltyProjectStatuses.Active && trendingProjectIds.includes(aProject.id),
    );
  }

  return projects.filter((aProject) =>
    aProject.status === LoyaltyProjectStatuses.Active && aProject.startAt
      ? aProject.startAt > new Date(Date.now() - 14 * 24 * 60 * 1000)
      : false,
  );
};

export const filterRewardsProjects = (projects: GetLoyaltyProjectShort[], rewardType: LoyaltyProjectRewards) => {
  if (rewardType === LoyaltyProjectRewards.Whitelist) {
    return projects.filter(
      (aProject) => aProject.status === LoyaltyProjectStatuses.Active && aProject.rewards.whitelisting === true,
    );
  }
  if (rewardType === LoyaltyProjectRewards.NFT) {
    return projects.filter(
      (aProject) =>
        aProject.status === LoyaltyProjectStatuses.Active &&
        aProject.rewards.tokens.filter((aToken) => aToken.symbol.toLowerCase().includes('nft')),
    );
  }

  return projects.filter(
    (aProject) =>
      aProject.status === LoyaltyProjectStatuses.Active &&
      aProject.rewards.tokens.filter((aToken) => !aToken.symbol.toLowerCase().includes('nft')),
  );
};

export const filterStatusProjects = (projects: GetLoyaltyProjectShort[], status: LoyaltyProjectStatuses) => {
  return projects.filter((aProject) => aProject.status === status);
};
