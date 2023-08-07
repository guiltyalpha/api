import { LoyaltyReward } from '../../../entity';
import { IPagination } from '../common/common.types';
import {
  CheckSpaceTwitterLoyaltyTaskBody,
  EmailLoyaltyTaskBody,
  FollowTwitterLoyaltyTaskBody,
  QuizLoyaltyTaskBody,
  JoinDiscordLoyaltyTaskBody,
  JoinTelegramLoyaltyTaskBody,
  MentionTwitterLoyaltyTaskBody,
  PartnerLoyaltyTaskBody,
  ReferralLinkLoyaltyTaskBody,
  ReTweetQuoteTwitterLoyaltyTaskBody,
  ReTweetTwitterLoyaltyTaskBody,
  RoleDiscordLoyaltyTaskBody,
  SuggestionLoyaltyTaskBody,
  TweetTwitterLoyaltyTaskBody,
  VisitLinkLoyaltyTaskBody,
  SignUpLoyaltyTaskBody,
  WatchVideoLoyaltyTaskBody,
  CompleteOnboardingLoyaltyTaskBody,
  TokenTaskBody,
  NFTTaskBody,
  BlockchainUserTaskBody,
  ValueHolderTaskBody,
  NativeHolderTaskBody,
  DailyTaskBody,
  CustomWebhookTaskBody,
  ImageUploadTaskBody,
  InviteTaskBody,
  DEXTaskBody,
  BridgeTaskBody,
} from './tasks';

export enum LoyaltyTaskStatus {
  Active = 'active',
  Done = 'done',
  Expired = 'expired',
  AdditionalProgram = 'additionalProgram',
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

export interface LoyaltyProjectsScoreboard extends LoyaltyProjectUsersScoreboard {
  id: number;
  place: number;
  status?: StickyMenuInvestorInfoLuckDrawStatus;
}

export interface LoyaltyProjectUsersScoreboard {
  wallet: string;
  earnedPoints: number;
  place?: number;
}

export interface RewardToken {
  symbol: string;
  amount: number;
  logo?: string | null;
}

export interface Rewards {
  whitelisting?: boolean | undefined;
  tokens: RewardToken[];
}

export interface PartnerProject {
  logo?: string | null | undefined;
  verificationIcon: boolean;
  name: string;
  linkTitle?: string | null;
}

export interface LoyaltyProjectFilterOptions {
  campaign: LoyaltyProjectCampaign[];
  reward: LoyaltyProjectRewards[];
  status: LoyaltyProjectStatuses[];
  partner: string | null;
  visible: boolean;
  featured: boolean;
  trending: boolean;
  paginate: boolean;
  full: boolean;
  page: number;
  search: string;
}

export interface QuestShort {
  // common
  id: number;
  partnerProjects: PartnerProject[];
  status: LoyaltyProjectStatuses;
  startAt: Date | null;
  endAt: Date | null;
  title: string; // or projectName
  rewards: Rewards;
  linkTitle: string;

  // admin panel
  projectType: QuestType;
  shortDescription: string;

  // homepage
  preview_img: string | null;
}

export interface RewardTable {
  place: string;
  placeRewards: string;
}

export type StickyMenuInvestorInfoLuckDrawStatus = 'notEligible' | 'eligible' | 'loser' | 'winner' | 'participant';

export interface StickyMenuInvestorInfoLuckDraw {
  status: StickyMenuInvestorInfoLuckDrawStatus;
  requiredPoints: number;
}

export interface NextPrizePool {
  pointsToNextLevel: string;
  rewards: string;
}

export interface StickyMenuInvestorInfo {
  rewardsTable: RewardTable[];
  place: number;
  earnedPoints: number;
  currentPrizePool: Rewards;
  nextPrizePool: NextPrizePool | undefined;
  isClaimed: boolean | undefined;
  luckyDraw: StickyMenuInvestorInfoLuckDraw | null;
  guaranteed?: { status: string };
}

export interface GetLoyaltyProject {
  id: number;
  completed: boolean;
  linkTitle: string;
  title: string;
  partnerProjects: PartnerProject[];
  status: LoyaltyProjectStatuses;
  projectType: QuestType;
  rewards: Rewards;
  startAt: Date | null;
  endAt: Date | null;
  claimingStartAt: Date | null;
  claimingEndAt: Date | null;
  projectDescription: string;
  shortDescription: string;
  socialDescription: string;
  loyaltyTasks?: LoyaltyTaskDashboard[];
  preview_img: string | null;
  fullRewards: { rewards: Array<LoyaltyReward & { tokenType?: TokenType }> };
  participants: number;
}

export interface LoyaltyTaskDashboard {
  id: number;
  title: string;
  points: number;
  startAt?: Date;
  endAt?: Date;
  type: LoyaltyTaskType;
  isOnboardingTask: boolean;
  body: any;
  status: LoyaltyTaskStatus;
}

export interface LoyaltyProjectBody {
  minTokenAmount?: number;
  scoreboardRewards: ScoreboardRewards;
  luckyDrawRewards: LuckyDrawRewards;
  guaranteedRewards: GuaranteedRewards;
}

export interface ScoreboardRewards {
  rewards: LoyaltyProjectScoreboardReward[];
  minTokenAmount: number;
}

export interface LuckyDrawRewards {
  rewards: LoyaltyProjectScoreboardReward[];
  minTokenAmount: number;
  eligibleUsersCount: number;
  luckyDrawThreshold: number;
}

export interface GuaranteedRewards {
  rewards: LoyaltyProjectScoreboardReward[];
  minTokenAmount: number;
  guaranteedThreshold: number;
}

export interface LoyaltyProjectScoreboardReward {
  id: number;
  startPlace: number;
  endPlace: number;
  whitelisting: boolean;
  whitelistingName?: string;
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
  Guaranteed = 'guaranteed',
}

export enum TokenType {
  Nft = 'nft',
  Aq = 'aq',
  Token = 'token',
  Whitelist = 'whitelist',
}

export enum LoyaltyTaskType {
  VisitLink = 'visitLink',
  Medium = 'medium',
  ReferralLink = 'referralLink',
  Quiz = 'quiz',
  Suggestion = 'suggestion',
  Email = 'email',
  FollowTwitter = 'followTwitter',
  MentionTwitter = 'mentionTwitter',
  TweetTwitter = 'tweetTwitter',
  ReTweetTwitter = 'reTweetTwitter',
  ReTweetQuoteTwitter = 'reTweetQuoteTwitter',
  CheckSpaceTwitter = 'checkSpaceTwitter',
  JoinDiscord = 'joinDiscord',
  RoleDiscord = 'roleDiscord',
  Partner = 'partner',
  JoinTelegram = 'joinTelegram',
  SignUp = 'signUp',
  WatchVideo = 'watchVideo',
  CompletedOnboarding = 'completedOnboarding',
  Token = 'token',
  NFT = 'nft',
  BlockchainUser = 'blockchainUser',
  ValueHolder = 'valueHolder',
  NativeHolder = 'nativeHolder',
  Daily = 'daily',
  CustomWebhook = 'customWebhook',
  DEXLiquidityProvider = 'dexLiquidityProvider',
  ImageUpload = 'imageUpload',
  Invite = 'invite',
  Bridge = 'allBridge',
}

export type LoyaltyTaskBody =
  | VisitLinkLoyaltyTaskBody
  | QuizLoyaltyTaskBody
  | ReferralLinkLoyaltyTaskBody
  | FollowTwitterLoyaltyTaskBody
  | MentionTwitterLoyaltyTaskBody
  | TweetTwitterLoyaltyTaskBody
  | ReTweetTwitterLoyaltyTaskBody
  | ReTweetQuoteTwitterLoyaltyTaskBody
  | CheckSpaceTwitterLoyaltyTaskBody
  | SuggestionLoyaltyTaskBody
  | EmailLoyaltyTaskBody
  | JoinDiscordLoyaltyTaskBody
  | RoleDiscordLoyaltyTaskBody
  | PartnerLoyaltyTaskBody
  | JoinTelegramLoyaltyTaskBody
  | SignUpLoyaltyTaskBody
  | WatchVideoLoyaltyTaskBody
  | CompleteOnboardingLoyaltyTaskBody
  | DEXTaskBody
  | TokenTaskBody
  | NFTTaskBody
  | BlockchainUserTaskBody
  | ValueHolderTaskBody
  | NativeHolderTaskBody
  | DailyTaskBody
  | CustomWebhookTaskBody
  | ImageUploadTaskBody
  | BridgeTaskBody
  | InviteTaskBody;

export type AdditionalProgram = {
  pointsPerLike?: number;
  pointsPerReTweet?: number;
  individualDuration?: number;
};

export type PartnerTask = {
  projectId: number;
  projectLink?: string;
  tasksCount: number;
};

export enum SuggestionStatus {
  OnReview = 'onReview',
  Confirmed = 'confirmed',
  Rejected = 'rejected',
}

export type CompletedLoyaltyTask = {
  loyaltyTaskId: number;
  completedAt: Date;
  body: CompletedLoyaltyTaskBody;
};

export type CompletedLoyaltyTaskBody = {
  additionalProgram?: AdditionalProgramProgress;
  suggestion?: SuggestionProgress;
  email?: string;
  answer?: string;
  redirectLink?: string;
  description?: string;
};

export type CompletedLoyaltyTasks = CompletedLoyaltyTask[];

export type AdditionalProgramProgress = {
  earnedPoints?: number;
  tweetId: string;
  additionalProgramEndAt: Date;
  likes?: TweetStatsRecord;
  reTweets?: TweetStatsRecord;
};

export type TweetStatsRecord = {
  count: number;
  users: string[];
};

export type SuggestionProgress = {
  description?: string;
};

export interface GetLoyaltyProjectShort {
  // common
  id: number;
  partnerProjects: PartnerProject[];
  status: LoyaltyProjectStatuses;
  startAt: Date | null;
  endAt: Date | null;
  title: string; // or projectName
  rewards: Rewards;
  linkTitle: string;

  // admin panel
  projectType: QuestType;
  shortDescription: string;

  // homepage
  preview_img: string | null;
}
export interface GetLoyaltyProjectsResponse {
  loyaltyProjects: GetLoyaltyProjectShort[];
  projectsTitle: string[];
  isShowMore: boolean;
  searchCount: number | null;
}

export interface LoyaltyProjectsScoreboard extends LoyaltyProjectUsersScoreboard {
  id: number;
  place: number;
  status?: StickyMenuInvestorInfoLuckDrawStatus;
}

export interface LoyaltyProjectUsersScoreboard {
  wallet: string;
  earnedPoints: number;
  place?: number;
  // projectTasksCount: number;
  // completedProjectTasksCount: number;
}

export interface LoyaltyProjectsScoreboardResponse extends IPagination<any> {
  scoreboard: LoyaltyProjectsScoreboard[];
  userInfo?: LoyaltyProjectUsersScoreboard | null;
  page: number;
  pageSize: number;
  luckyDrawWinnersCount?: number | null;
  eligibleUsersCount?: number | null;
}

export interface GetLoyaltyEvent {
  title: string | null;
  shortDescription: string | null;
  description: string;
  bucket: string;
}
