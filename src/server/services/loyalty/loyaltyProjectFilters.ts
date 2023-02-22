import { trendingLoyaltyProjectsModel } from '../../../db/models/tradingLoyaltyProjectsModel';
import {
  GetLoyaltyProjectShort,
  LoyaltyProjectRewards,
  LoyaltyProjectStatuses,
  LoyaltyProjectTrending,
} from '../../../shared/types/interfaces/loyalty';

export const filterTrendingProjects = async (
  projects: GetLoyaltyProjectShort[],
  filterTypes: LoyaltyProjectTrending[],
) => {
  const result: GetLoyaltyProjectShort[] = [];
  for (const filterType of filterTypes) {
    if (filterType === LoyaltyProjectTrending.Trending) {
      const trendingProjectIds = await trendingLoyaltyProjectsModel.getProjectIds();
      result.push(
        ...projects.filter(
          (aProject) => aProject.status === LoyaltyProjectStatuses.Active && trendingProjectIds.includes(aProject.id),
        ),
      );
    }
    if (filterType === LoyaltyProjectTrending.Newest) {
      result.push(
        ...projects.filter((aProject) =>
          aProject.status === LoyaltyProjectStatuses.Active && aProject.startAt
            ? aProject.startAt > new Date(Date.now() - 14 * 24 * 60 * 1000)
            : false,
        ),
      );
    }
  }
  return result;
};

export const filterRewardsProjects = (projects: GetLoyaltyProjectShort[], rewardTypes: LoyaltyProjectRewards[]) => {
  const result: GetLoyaltyProjectShort[] = [];
  const addInResult = (filteredProjects: GetLoyaltyProjectShort[]) => {
    filteredProjects.forEach((aFilteredProject) => {
      const isAddedProject = result.find((anAddedProject) => anAddedProject.id === aFilteredProject.id);
      if (!isAddedProject) result.push(aFilteredProject);
    });
  };
  for (const rewardType of rewardTypes) {
    if (rewardType === LoyaltyProjectRewards.Whitelist) {
      const filteredProjects = projects.filter(
        (aProject) => aProject.status === LoyaltyProjectStatuses.Active && aProject.rewards.whitelisting === true,
      );
      addInResult(filteredProjects);
    }
    if (rewardType === LoyaltyProjectRewards.NFT) {
      const filteredProjects = projects.filter(
        (aProject) =>
          aProject.status === LoyaltyProjectStatuses.Active &&
          aProject.rewards.tokens.filter((aToken) => aToken.symbol.toLowerCase().includes('nft')).length > 0,
      );
      addInResult(filteredProjects);
    }

    if (rewardType === LoyaltyProjectRewards.Token) {
      const filteredProjects = projects.filter(
        (aProject) =>
          aProject.status === LoyaltyProjectStatuses.Active &&
          aProject.rewards.tokens.length > 0 &&
          aProject.rewards.tokens.filter((aToken) => !aToken.symbol.toLowerCase().includes('nft')).length > 0,
      );
      addInResult(filteredProjects);
    }
  }
  return result;
};

export const filterStatusProjects = (projects: GetLoyaltyProjectShort[], statuses: LoyaltyProjectStatuses[]) => {
  const result: GetLoyaltyProjectShort[] = [];
  for (const status of statuses) {
    result.push(...projects.filter((aProject) => aProject.status == status));
  }
  return result;
};
