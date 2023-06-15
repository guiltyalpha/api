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
  paginate: boolean;
}

export interface LoyaltyProjectBody {
  minTokenAmount?: number;
  scoreboardRewards: {
    rewards: LoyaltyProjectScoreboardReward[];
    minTokenAmount: number;
  };
  luckyDrawRewards: {
    rewards: LoyaltyProjectScoreboardReward[];
    minTokenAmount: number;
    eligibleUsersCount: number;
    luckyDrawThreshold: number;
  };
}

export interface LoyaltyProjectScoreboardReward {
  id: number;
  startPlace: number;
  endPlace: number;
  whitelisting: boolean;
  tokens: LoyaltyProjectTokenAmountReward[];
}

export interface LoyaltyProjectTokenAmountReward {
  id: number;
  amount: number;
  token: any;
  tokenId?: number;
  reward: any;
  rewardId?: number;
}

export enum QuestType {
  Scoreboard = 'scoreboard',
  LuckyDraw = 'luckyDraw',
}
