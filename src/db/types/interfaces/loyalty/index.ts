export enum LoyaltyTaskStatus {
  Active = 'active',
  Done = 'done',
  Expired = 'expired',
  AdditionalProgram = 'additionalProgram',
  MultipleDone = 'multipleDone',
}

export enum LoyaltyProjectStatuses {
  Soon = 'soon',
  Expired = 'expired',
  Participating = 'participating',
  Active = 'active',
}

export enum LoyaltyProjectRewards {
  Token = 'token',
  NFT = 'nft',
  Whitelist = 'whitelist',
}
export enum LoyaltyProjectCampaign {
  Trending = 'trending',
  Newest = 'newest',
}

export interface LoyaltyProjectFilterOptions {
  campaign: LoyaltyProjectCampaign[];
  reward: LoyaltyProjectRewards[];
  status: LoyaltyProjectStatuses[];
  partner: string | null;
  visible: boolean;
  featured: boolean;
  all: boolean;
  trending: boolean;
}

export interface LoyaltyProjectBody {
  minTokenAmount: number;
  scoreboardRewards: LoyaltyProjectScoreboardReward[];
}

interface LoyaltyProjectScoreboardReward {
  id: number;
  startPlace: number;
  endPlace: number;
  whitelisting: boolean;
  loyaltyProject?: any;
  loyaltyProjectId?: number;
  tokenAmountRewards: LoyaltyProjectTokenAmountReward[];
}

interface LoyaltyProjectTokenAmountReward {
  id: number;
  amount: number;
  token: any;
  tokenId: number;
  reward: any;
  rewardId: number;
}

export interface LoyaltyProjectBody {
  minTokenAmount: number;
  scoreboardRewards: LoyaltyProjectScoreboardReward[];
}

interface LoyaltyProjectScoreboardReward {
  id: number;
  startPlace: number;
  endPlace: number;
  whitelisting: boolean;
  loyaltyProject?: any;
  loyaltyProjectId?: number;
  tokenAmountRewards: LoyaltyProjectTokenAmountReward[];
}

interface LoyaltyProjectTokenAmountReward {
  id: number;
  amount: number;
  token: any;
  tokenId: number;
  reward: any;
  rewardId: number;
}
