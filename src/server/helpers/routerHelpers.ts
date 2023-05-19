import {
  LoyaltyProjectFilterOptions,
  LoyaltyProjectRewards,
  LoyaltyProjectStatuses,
  LoyaltyProjectCampaign,
} from '../types/interfaces/loyalty';

interface IGetFilterOptionsQuery {
  campaign?: string;
  reward?: string;
  status?: string;
  partner?: string;
  visible?: string;
  featured?: string;
  all?: string;
  trending?: string;
  paginate?: string;
  full?: string;
}

export const getFilterOptions = (query: IGetFilterOptionsQuery): LoyaltyProjectFilterOptions => {
  const filterOptions: LoyaltyProjectFilterOptions = {
    campaign: [],
    reward: [],
    status: [],
    partner: null,
    visible: !query.visible || query.visible === 'true',
    featured: query.featured === 'true',
    all: query.all === 'true',
    trending: query.trending === 'true',
    paginate: !query.paginate || query.paginate === 'true',
    full: query.full === 'true',
  };

  if (query.partner) filterOptions.partner = query.partner;

  if (query.all) {
    filterOptions.all = true;
    filterOptions.featured = false;
    return filterOptions;
  }

  if (query.campaign)
    filterOptions.campaign = addOptions<LoyaltyProjectCampaign>(query.campaign, LoyaltyProjectCampaign);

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
