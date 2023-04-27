import { trendingLoyaltyProjectsModel } from '../../../db/models/tradingLoyaltyProjectsModel';
import {
  GetLoyaltyProjectShort,
  LoyaltyProjectRewards,
  LoyaltyProjectStatuses,
  LoyaltyProjectCampaign,
} from '../../types/interfaces/loyalty';

export const filterCampaignProjects = async (
  projects: GetLoyaltyProjectShort[],
  filterTypes: LoyaltyProjectCampaign[],
) => {
  const result: GetLoyaltyProjectShort[] = [];
  const addInResult = (filteredProjects: GetLoyaltyProjectShort[]) => {
    filteredProjects.forEach((aFilteredProject) => {
      const isAddedProject = result.find((anAddedProject) => anAddedProject.id === aFilteredProject.id);
      if (!isAddedProject) result.push(aFilteredProject);
    });
  };
  for (const filterType of filterTypes) {
    if (filterType === LoyaltyProjectCampaign.Trending) {
      const trendingProjectIds = await trendingLoyaltyProjectsModel.getProjectIds();
      const filteredProjects = projects.filter((aProject) => trendingProjectIds.includes(aProject.id));
      addInResult(filteredProjects);
    }
    if (filterType === LoyaltyProjectCampaign.Newest) {
      const filteredProjects = projects.filter((aProject) =>
        aProject.startAt ? aProject.startAt > new Date(Date.now() - 14 * 24 * 60 * 60 * 1000) : false,
      );
      addInResult(filteredProjects);
    }
  }

  const addTrendingProjects = async (projects: GetLoyaltyProjectShort[]) => {
    const trendingProjectIds = await trendingLoyaltyProjectsModel.getProjectIds();
    const filteredProjects = projects.filter((aProject) => trendingProjectIds.includes(aProject.id));
    addInResult(filteredProjects);
  };

  const addNewestProjects = (projects: GetLoyaltyProjectShort[]) => {
    const filteredProjects = projects.filter((aProject) =>
      aProject.startAt ? aProject.startAt > new Date(Date.now() - 14 * 24 * 60 * 60 * 1000) : false,
    );
    addInResult(filteredProjects);
  };

  for (const filterType of filterTypes) {
    if (filterType === LoyaltyProjectCampaign.Trending) {
      await addTrendingProjects(projects);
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
      const filteredProjects = projects.filter((aProject) => aProject.rewards.whitelisting === true);
      addInResult(filteredProjects);
    }
    if (rewardType === LoyaltyProjectRewards.NFT) {
      const filteredProjects = projects.filter(
        (aProject) =>
          aProject.rewards.tokens.filter((aToken) => aToken.symbol.toLowerCase().includes('nft')).length > 0,
      );
      addInResult(filteredProjects);
    }

    if (rewardType === LoyaltyProjectRewards.Token) {
      const filteredProjects = projects.filter(
        (aProject) =>
          aProject.rewards.tokens.length > 0 &&
          aProject.rewards.tokens.filter(
            (aToken) => !aToken.symbol.toLowerCase().includes('nft') && !aToken.symbol.toLowerCase().includes('aq'),
          ).length > 0,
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

export const filterVisibleProject = (projects: GetLoyaltyProjectShort[], visible: boolean) =>
  projects.filter((project) => project.visible === visible);

export const filterFeaturedProject = (projects: GetLoyaltyProjectShort[], featured: boolean) =>
  projects.filter((project) => project.featured === featured);
