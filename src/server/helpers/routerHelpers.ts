import {
  LoyaltyProjectFilterOptions,
  LoyaltyProjectRewards,
  LoyaltyProjectStatuses,
  LoyaltyProjectTrending,
} from '../types/interfaces/loyalty';

interface IGetFilterOptionsQuery {
  trending?: string;
  reward?: string;
  status?: string;
  visible?: string;
  featured?: string;
}

export const getFilterOptions = (query: IGetFilterOptionsQuery): LoyaltyProjectFilterOptions => {
  const filterOptions: LoyaltyProjectFilterOptions = {
    trending: [],
    reward: [],
    status: [],
    visible: !query.visible || query.visible === 'true',
    featured: !query.featured || query.featured === 'true',
  };
  if (query.trending)
    filterOptions.trending = addOptions<LoyaltyProjectTrending>(query.trending, LoyaltyProjectTrending);

  if (query.reward) filterOptions.reward = addOptions<LoyaltyProjectRewards>(query.reward, LoyaltyProjectRewards);

  if (query.status) filterOptions.status = addOptions<LoyaltyProjectStatuses>(query.status, LoyaltyProjectStatuses);

  return filterOptions;
};

const addOptions = <T>(query: string, enumValues: Record<string, string>): T[] => {
  const options: T[] = [];
  const trendingOptions = query.split(',');
  trendingOptions.forEach((option) => {
    if (Object.values<string>(enumValues).includes(option)) {
      options.push(option as unknown as T);
    }
  });
  return options;
};
