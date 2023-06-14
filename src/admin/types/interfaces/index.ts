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

export interface AnalyzingData {
  questCompletedUnlimitedTaskId: number;
  loyaltyTaskId: number;
  tweetId: string;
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
  questCompletedUnlimitedTaskId: number;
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

export enum TokensStorageHistoryTypes {
  loyaltyProject = 'loyaltyProject',
  referral = 'referral',
  gameBet = 'game_bet',
  gameWin = 'game_win',
  gameCancel = 'game_cancel',
}
