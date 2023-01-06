import { Project } from '../../../db/entity/Project';

export interface TwitterTokenObject {
  twitterId: string;
  oauthAccessToken: string;
  oauthAccessTokenSecret: string;
}

export interface DiscordTokenObject {
  discordId: string;
  accessToken: string;
  refreshToken: string;
  expiredIn: number;
}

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

export enum TokensStorageHistoryTypes {
  loyaltyProject = 'loyaltyProject',
  referral = 'referral',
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

export interface AnalyzingData {
  loyaltyProgressId: number;
  loyaltyTaskId: number;
  tweetId: string;
  likes: UserSavedStats;
  reTweets: UserSavedStats;
  paginationToken?: {
    likes?: string;
    reTweet?: string;
    quoteReTweet?: string;
  };
}

export interface TweetAnalyzerDto {
  investorId: number;
  analyzingData: AnalyzingData[];
}

export interface TweetAnalyzingProgress {
  tweetAnalyzerData: TweetAnalyzerDto;
  checkedTweets: string[];
  onCheckingData: AnalyzingData | null;
}

export interface TweetCheckUserValue {
  investorId: number;
  loyaltyProgressId: number;
  loyaltyTaskId: number;
  type: TweetStatsTypeEnum;
  uncheckedUsers: {
    id: string;
    username: string;
  }[];
}

export enum TweetStatsTypeEnum {
  Likes = 'likes',
  ReTweets = 'reTweets',
}

export interface UserStatsObject {
  id: string;
  username: string;
}

export interface UserSavedStats {
  count: number;
  users: string[];
}
