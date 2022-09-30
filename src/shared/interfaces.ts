import { Project } from '../db/entity/Project';

export interface TwitterTokenObject {
  twitterId: string;
  accessToken: string;
  refreshToken: string;
  expiredIn: number;
}

export interface DiscordTokenObject {
  discordId: string;
  accessToken: string;
  refreshToken: string;
  expiredIn: number;
}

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
  [LoyaltyTaskType.JoinDiscord]: 'Social interaction',
  [LoyaltyTaskType.RoleDiscord]: 'Social interaction',
};

export interface GetProjects {
  id: number;
  previewImage: string;
  subscribeStartAt: Date | null;
  subscribeEndAt: Date | null;
  projectName: string;
  shortDescription: string;
  projectStartAt: Date | null;
  projectEndAt: Date | null;
  hardcap: number | null;
  projectCurrency: string | null;
  linkTitle: string | null;
  status: ProjectStatus | null;
  network: string | any;
  isNFT: boolean;
}

export interface LoyaltyProject {
  previewImage: string;
  projectName: string;
  shortDescription: string;
  startAt: Date | null;
  endAt: Date | null;
  linkTitle: string | null;
  projectDescription?: string;
  media?: Media;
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

export interface LoyaltyTask {
  id: number;
  title: string;
  points: number;
  startAt?: Date | null;
  endAt?: Date | null;
  type: string;
  body?: LoyaltyTaskBody;
  status?: string;
}

export type CompletedLoyaltyTask = {
  loyaltyTaskId: LoyaltyTask['id'];
  completedAt: Date;
  body?: any;
};
export type CompletedLoyaltyTasks = CompletedLoyaltyTask[];

export interface GetDashboardTaskBody {
  id: number;
  title: string;
  points: number;
  startAt?: Date | null;
  endAt?: Date | null;
  type: string;
  body?: any;
  status?: string;
}

export enum LoyaltyTaskStatus {
  Active = 'active',
  Done = 'done',
  Expired = 'expired',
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
  media?: Media;
  backgroundImage: string | null;
  avatar: string | null;
  startAt: Date | null;
  endAt: Date | null;
  linkTitle: string | null;
  loyaltyTasks: LoyaltyTask[] | undefined;
  tasks: {
    total: number;
    done: number;
  };
  points: {
    total: number;
    earned: number;
  };
  taskTypes: string[];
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

export enum EventTypes {
  PageVisit = 'PageVisit',
  // TODO: need to add all types
}

export enum ProjectStatus {
  OpenWhitelisting = 'Whitelisting Open',
  ClosedWhitelisting = 'Whitelisting Closed',
  Sale = 'Sale',
  Ended = 'Ended',
  Live = 'Live',
  Applied = 'Applied',
  Whitelisted = 'Whitelisted',
  NotWhitelisted = 'Not Whitelisted',
  NotFunded = 'Not Funded',
  Participated = 'Participated',
}

export enum SocialMedia {
  facebook = 'facebook',
  twitter = 'twitter',
  instagram = 'instagram',
  telegram = 'telegram',
  discord = 'discord',
  reddit = 'reddit',
  youtube = 'youtube',
  medium = 'medium',
}

export interface GetProjectStatus {
  id: number;
  status: ProjectStatus | null;
}

export interface GetProject {
  redirectUrl?: GetProject;
  id: number;
  backgroundImage: string;
  subscribeStartAt: Date | null;
  subscribeEndAt: Date | null;
  projectName: string;
  shortDescription: string;
  media: Project['media'];
  projectDescription: Project['projectDescription'];
  projectStartAt: Date | null;
  projectEndAt: Date | null;
  participateButton: string | null;
  bucket: string;
  // hardcap: number | null;
  projectCurrency: string | null;
  tokenSymbol: string;
  // pricePerToken: number;
  // minAllocation: number;
  // maxAllocation: number;
  tokenAvatar: string;
  isNFT: boolean;
  projectCurrencyAddress: string | null;
  projectAddress: Project['projectAddress'];
  showStickyMenu: boolean;
  chainId: number;
  projectCurrencyIcon: string;
  // node: string;
  status: ProjectStatus | null;
  sales: {
    id: number;
    totalSupply: number;
    headImage: string;
    hardCap: number | null;
    minAllocation: number;
    maxAllocation: number;
    pricePerToken: number;
    hideAllocation: boolean;
    hideProgress: boolean;
    precision: number;
    fulfilledAllocation: number;
  }[];
  whitelist?: WhitelistForProject | null;
  withWhitelist: boolean;
}

export interface SocialTask {
  id: number;
  socialMedia: SocialMedia;
  taskTitle: string;
  taskDescription: string;
  actionTitle: string;
  actionLink: string;
}

export interface WhitelistForProject {
  projectId: number;
  projectName: string;
  projectInfo: string | null;
  basicInfo: string | null;
  socialTasks: SocialTask[];
}

export interface HeroSectionData {
  createdAt: string;
  description: string;
  linkTitle: string;
  image: string;
  projectId: number;
  projectName: string;
  priorityNumber: number;
  status: boolean;
  updatedAt: string;
}

export interface DashboardSale {
  previewImage: string;
  projectName: string;
  tokenSymbol: string;
  boughtAllocation: number;
  claimedAllocation: number;
  nextClaimDate: Date;
  saleId: string;
  projectAddress: string;
  projectCurrency: string;
  pricePerToken: number;
  availableClaim: number;
  isNFT: boolean;
}

export interface DashboardProject {
  projectId: number;
  projectName: string;
  projectNetwork: string;
  projectStartAt: Date | null;
  projectEndAt: Date | null;
  status: string | null;
  linkTitle: string | null;
}

export interface DashboardProjectStatuses {
  projectId: number;
  status: string | null;
}

export interface GetPartners {
  id: number;
  title: string;
  description: string;
  image: string;
  link: string;
  priorityNumber: number;
}

export interface GetEvent {
  title: string | null;
  shortDescription: string | null;
  description: string;
  link: string;
  isBanner: boolean;
  bucket: string;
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
  description: string | null;
}

export interface MentionTwitterLoyaltyTaskBody {
  mentionUserId: string;
  mentionUserName: string;
  description: string | null;
}

export interface TweetTwitterLoyaltyTaskBody {
  tweetText: string;
  description: string | null;
}

export interface ReTweetTwitterLoyaltyTaskBody {
  tweetId: string;
  description: string | null;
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
  | SuggestionLoyaltyTaskBody
  | EmailLoyaltyTaskBody
  | JoinDiscordLoyaltyTaskBody
  | RoleDiscordLoyaltyTaskBody;
