import {
  LoyaltyProjectFilterOptions,
  LoyaltyProjectRewards,
  LoyaltyProjectStatuses,
  LoyaltyProjectTrending,
} from '../types/interfaces/loyalty';

export const getFilterOptions = (query) => {
  const filterOptions: LoyaltyProjectFilterOptions = {
    trending: [],
    reward: [],
    status: [],
    visible: true,
    featured: true,
  };
  if (query.trending) {
    const trendingOptions = (query.trending as string).split(',');
    trendingOptions.forEach((option) => {
      if (Object.values<string>(LoyaltyProjectTrending).includes(option)) {
        filterOptions.trending.push(option as LoyaltyProjectTrending);
      }
    });
  }
  if (query.reward) {
    const trendingOptions = (query.reward as string).split(',');
    trendingOptions.forEach((option) => {
      if (Object.values<string>(LoyaltyProjectRewards).includes(option)) {
        filterOptions.reward.push(option as LoyaltyProjectRewards);
      }
    });
  }
  if (query.status) {
    const trendingOptions = (query.status as string).split(',');
    trendingOptions.forEach((option) => {
      if (Object.values<string>(LoyaltyProjectStatuses).includes(option)) {
        filterOptions.status.push(option as LoyaltyProjectStatuses);
      }
    });
  }

  filterOptions.visible = !query.visible || query.visible === 'true';
  filterOptions.featured = !query.featured || query.featured === 'true';

  return filterOptions;
};
