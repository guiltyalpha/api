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
  DailyTaskBody,
  TokenTaskBody,
  NFTTaskBody,
  BlockchainUserTaskBody,
  ValueHolderTaskBody,
  NativeHolderTaskBody,
  CustomWebhookTaskBody,
  DEXTaskBody,
  ImageUploadTaskBody,
  InviteTaskBody,
} from './tasks';
import { IPagination } from '../common/common.types';
import { LoyaltyProjectBody } from '../../../../db/types/interfaces/loyalty';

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
}

enum CommonLoyaltyTaskTypeEnum {
  Quest = 'Quest',
  VisitSite = 'Visit site',
  ReferFriend = 'Refer friend',
  Suggestions = 'Suggestions',
  SocialInteraction = 'Social interaction',
  Partner = 'Partner',
  Onboarding = 'Onboarding',
}

// interface Media {
//   discord?: string | null;
//   telegram?: string | null;
//   instagram?: string | null;
//   twitter?: string | null;
//   whitepaper?: string | null;
//   projectSite?: string | null;
//   facebook?: string | null;
//   reddit?: string | null;
//   youtube?: string | null;
//   medium?: string | null;
//   github?: string | null;
//   linkedin?: string | null;
// }

export const CommonLoyaltyTaskType = {
  [LoyaltyTaskType.Quiz]: CommonLoyaltyTaskTypeEnum.Quest,
  [LoyaltyTaskType.VisitLink]: CommonLoyaltyTaskTypeEnum.VisitSite,
  [LoyaltyTaskType.ReferralLink]: CommonLoyaltyTaskTypeEnum.ReferFriend,
  [LoyaltyTaskType.Suggestion]: CommonLoyaltyTaskTypeEnum.Suggestions,
  [LoyaltyTaskType.Email]: CommonLoyaltyTaskTypeEnum.Suggestions,
  [LoyaltyTaskType.Medium]: CommonLoyaltyTaskTypeEnum.SocialInteraction,
  [LoyaltyTaskType.FollowTwitter]: CommonLoyaltyTaskTypeEnum.SocialInteraction,
  [LoyaltyTaskType.MentionTwitter]: CommonLoyaltyTaskTypeEnum.SocialInteraction,
  [LoyaltyTaskType.TweetTwitter]: CommonLoyaltyTaskTypeEnum.SocialInteraction,
  [LoyaltyTaskType.ReTweetTwitter]: CommonLoyaltyTaskTypeEnum.SocialInteraction,
  [LoyaltyTaskType.ReTweetQuoteTwitter]: CommonLoyaltyTaskTypeEnum.SocialInteraction,
  [LoyaltyTaskType.CheckSpaceTwitter]: CommonLoyaltyTaskTypeEnum.SocialInteraction,
  [LoyaltyTaskType.JoinDiscord]: CommonLoyaltyTaskTypeEnum.SocialInteraction,
  [LoyaltyTaskType.RoleDiscord]: CommonLoyaltyTaskTypeEnum.SocialInteraction,
  [LoyaltyTaskType.JoinTelegram]: CommonLoyaltyTaskTypeEnum.SocialInteraction,
  [LoyaltyTaskType.Partner]: CommonLoyaltyTaskTypeEnum.Partner,
  [LoyaltyTaskType.SignUp]: CommonLoyaltyTaskTypeEnum.Onboarding,
  [LoyaltyTaskType.WatchVideo]: CommonLoyaltyTaskTypeEnum.Onboarding,
  [LoyaltyTaskType.CompletedOnboarding]: CommonLoyaltyTaskTypeEnum.Onboarding,
};

export enum SuggestionStatus {
  OnReview = 'onReview',
  Confirmed = 'confirmed',
  Rejected = 'rejected',
}

interface RewardToken {
  symbol: string;
  amount: number;
  logo?: string | null;
}

export interface Rewards {
  whitelisting?: boolean | undefined;
  tokens: RewardToken[];
}

export interface RewardTable {
  place: string;
  placeRewards: string;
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

export interface StickyMenuInvestorInfoLuckDraw {
  status: StickyMenuInvestorInfoLuckDrawStatus;
  requiredPoints: number;
}

export type StickyMenuInvestorInfoLuckDrawStatus = 'notEligible' | 'eligible' | 'loser' | 'winner' | 'participant';

export interface LoyaltyProject {
  previewImage: string;
  projectName: string;
  shortDescription: string;
  startAt: Date | null;
  endAt: Date | null;
  linkTitle: string | null;
  projectDescription?: string;
  backgroundImage: string | null;
  bucket: string;
  tasks: {
    total: number;
    done: number;
  };
  points: {
    total: number;
    earned: number;
  };
}

export type AdditionalProgram = {
  pointsPerLike?: number;
  pointsPerReTweet?: number;
  individualDuration?: number;
};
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
  email: string;
  description?: string;
};

export type PartnerTask = {
  projectId: number;
  projectLink?: string;
  tasksCount: number;
};

export type TweetStatus = {
  id: string;
  likes: number;
  reTweets: number;
};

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

export interface Token {
  total: number;
  symbol: string;
  logo: string;
}

export interface PartnerProject {
  logo?: string | null | undefined;
  verificationIcon: boolean;
  name: string;
  linkTitle?: string | null;
}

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
  fullRewards: LoyaltyProjectBody;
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
}

export interface GetLoyaltyEvent {
  title: string | null;
  shortDescription: string | null;
  description: string;
  bucket: string;
}

export type AdditionalLoyaltyTaskBody = MentionTwitterLoyaltyTaskBody | ReTweetQuoteTwitterLoyaltyTaskBody;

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
  Guaranteed = 'guaranteed',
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
  | TokenTaskBody
  | NFTTaskBody
  | BlockchainUserTaskBody
  | ValueHolderTaskBody
  | NativeHolderTaskBody
  | DailyTaskBody
  | CustomWebhookTaskBody
  | DEXTaskBody
  | ImageUploadTaskBody
  | InviteTaskBody;
