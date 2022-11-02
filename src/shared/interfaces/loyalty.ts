import { LoyaltyTask } from '../../db/entity';

export enum LoyaltyTaskType {
  VisitLink = 'visitLink',
  ReferralLink = 'referralLink',
  Fulfilled = 'fulfilled',
  Suggestion = 'suggestion',
  Email = 'email',
  FollowTwitter = 'followTwitter',
  MentionTwitter = 'mentionTwitter',
  TweetTwitter = 'tweetTwitter',
  ReTweetTwitter = 'reTweetTwitter',
  ReTweetQuoteTwitter = 'reTweetQuoteTwitter',
  JoinDiscord = 'joinDiscord',
  RoleDiscord = 'roleDiscord',
}

export const CommonLoyaltyTaskType = {
  [LoyaltyTaskType.Fulfilled]: 'Quest',
  [LoyaltyTaskType.VisitLink]: 'Visit site',
  [LoyaltyTaskType.ReferralLink]: 'Refer friend',
  [LoyaltyTaskType.Suggestion]: 'Suggestions',
  [LoyaltyTaskType.Email]: 'Suggestions',
  [LoyaltyTaskType.FollowTwitter]: 'Social interaction',
  [LoyaltyTaskType.MentionTwitter]: 'Social interaction',
  [LoyaltyTaskType.TweetTwitter]: 'Social interaction',
  [LoyaltyTaskType.ReTweetTwitter]: 'Social interaction',
  [LoyaltyTaskType.ReTweetQuoteTwitter]: 'Social interaction',
  [LoyaltyTaskType.JoinDiscord]: 'Social interaction',
  [LoyaltyTaskType.RoleDiscord]: 'Social interaction',
};

export interface LoyaltyProject {
  previewImage: string;
  projectName: string;
  shortDescription: string;
  startAt: Date | null;
  endAt: Date | null;
  linkTitle: string | null;
  projectDescription?: string;
  media?: Media[];
  backgroundImage: string | null;
  avatar: string | null;
  bucket: string;
  tasks: {
    total: number;
    done: number;
  };
  points: {
    total: number;
    earned: number;
    available: number;
  };
}

interface Media {
  discord?: string | null;
  telegram?: string | null;
  instagram?: string | null;
  twitter?: string | null;
  whitepaper?: string | null;
  projectSite?: string | null;
  facebook?: string | null;
  reddit?: string | null;
  youtube?: string | null;
  medium?: string | null;
  github?: string | null;
  linkedin?: string | null;
}

export type AdditionalProgram = {
  pointsPerLike?: number;
  pointsPerReTweet?: number;
  individualDuration?: number;
};
export type AdditionalProgramProgress = {
  tweetId: string;
  additionalProgramEndAt: Date;
  likes?: number;
  comments?: number;
  reTweets?: number;
};

export type TweetStatus = {
  id: String;
  likes: number;
  reTweets: number;
};

export type CompletedLoyaltyTask = {
  loyaltyTaskId: number;
  completedAt: Date;
  body?: any;
};
export type CompletedLoyaltyTasks = CompletedLoyaltyTask[];

export enum LoyaltyTaskStatus {
  Active = 'active',
  Done = 'done',
  Expired = 'expired',
  AdditionalProgram = 'additionalProgram',
}

export interface GetLoyaltyProjects {
  participated: LoyaltyProject[];
  all: LoyaltyProject[];
  taskTypes: string[];
}

export interface GetLoyaltyProject {
  id: number;
  bucket: string;
  previewImage: string;
  projectName: string;
  shortDescription: string;
  projectDescription?: string;
  media: Media[];
  backgroundImage: string | null;
  avatar: string | null;
  startAt: Date | null;
  endAt: Date | null;
  linkTitle: string | null;
  loyaltyTasks?: LoyaltyTaskDashboard[];
  tasks: {
    total: number;
    done: number;
  };
  points: {
    total: number;
    earned: number;
    available?: number;
  };
  taskTypes: string[];
}

export interface LoyaltyTaskDashboard {
  id: number;
  title: String;
  points: number;
  startAt?: Date;
  endAt?: Date;
  type: LoyaltyTaskType;
  body: any;
  status: LoyaltyTaskStatus;
}

export interface LoyaltyProjectsScoreboard extends LoyaltyProjectUsersScoreboard {
  id: number;
  place: number;
}
export interface LoyaltyProjectUsersScoreboard {
  wallet: string;
  earnedPoints: number;
  projectTasksCount: number;
  completedProjectTasksCount: number;
}

export interface LoyaltyProjectsScoreboardResponse {
  scoreboard: LoyaltyProjectsScoreboard[];
  userInfo?: LoyaltyProjectUsersScoreboard;
}

export interface GetLoyaltyEvent {
  title: string | null;
  shortDescription: string | null;
  description: string;
  bucket: string;
}

export interface VisitLinkLoyaltyTaskBody {
  link: string;
  description: string | null;
}

export interface ReferralLinkLoyaltyTaskBody {
  redirectLink: string;
  description: string | null;
}

export interface FulfilledLoyaltyTaskBody {
  description: string;
  answers: Array<string>;
}

export interface FollowTwitterLoyaltyTaskBody {
  username: string;
  userId: string;
  description: string | null;
}

export interface MentionTwitterLoyaltyTaskBody {
  mentionUserId: string;
  mentionUserName: string;
  description: string | null;
  additionalProgram: AdditionalProgram | null;
}

export interface TweetTwitterLoyaltyTaskBody {
  tweetText: string;
  description: string | null;
}

export interface ReTweetTwitterLoyaltyTaskBody {
  tweetId: string;
  description: string | null;
}

export interface ReTweetQuoteTwitterLoyaltyTaskBody {
  tweetId: string;
  description: string | null;
  additionalProgram: AdditionalProgram | null;
}

export interface SuggestionLoyaltyTaskBody {
  description: string;
  email: string;
}

export interface EmailLoyaltyTaskBody {
  description: string;
}

export interface JoinDiscordLoyaltyTaskBody {
  serverId: string;
  inviteLink: string;
  description: string | null;
}
export interface RoleDiscordLoyaltyTaskBody {
  serverId: string;
  roleId: string;
  roleName: string;
  description: string | null;
}

export type LoyaltyTaskBody =
  | VisitLinkLoyaltyTaskBody
  | FulfilledLoyaltyTaskBody
  | ReferralLinkLoyaltyTaskBody
  | FollowTwitterLoyaltyTaskBody
  | MentionTwitterLoyaltyTaskBody
  | TweetTwitterLoyaltyTaskBody
  | ReTweetTwitterLoyaltyTaskBody
  | ReTweetQuoteTwitterLoyaltyTaskBody
  | SuggestionLoyaltyTaskBody
  | EmailLoyaltyTaskBody
  | JoinDiscordLoyaltyTaskBody
  | RoleDiscordLoyaltyTaskBody;
