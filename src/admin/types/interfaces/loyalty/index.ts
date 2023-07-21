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
  DEXTaskBody,
  ImageUploadTaskBody,
  InviteTaskBody,
  BridgeTaskBody,
} from './tasks';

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

export enum SuggestionStatus {
  OnReview = 'onReview',
  Confirmed = 'confirmed',
  Rejected = 'rejected',
}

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

export interface Token {
  total: number;
  symbol: string;
  logo: string;
}

export interface PartnerProject {
  logo?: string | null | undefined;
  verificationIcon: boolean;
  name: string;
}

export type AdditionalLoyaltyTaskBody = MentionTwitterLoyaltyTaskBody | ReTweetQuoteTwitterLoyaltyTaskBody;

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
  | InviteTaskBody
  | BridgeTaskBody;
