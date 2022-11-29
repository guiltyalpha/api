import { Queues } from '../interfaces';
import { addTaskInQueue } from '../services/sqs';

export interface AnalyzingData {
  loyaltyProgressId: number;
  loyaltyTaskId: number;
  tweetId: string;
  paginationToken?: {
    likes?: string;
    reTweet?: string;
    quoteReTweet?: string;
  };
}

export interface TweetAnalyzerDto {
  wallet: string;
  analyzingData: AnalyzingData[];
}

export interface TweetAnalyzingProgress {
  tweetAnalyzerData: TweetAnalyzerDto;
  checkedTweets: string[];
  onCheckingData: AnalyzingData | null;
}

export interface TweetCheckUserValue {
  wallet: string;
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

export const tweetAnalyzerService = async (tweetAnalyzerData: TweetAnalyzerDto) => {
  addTaskInQueue(Queues.likes, {
    tweetAnalyzerData,
    checkedTweets: [],
    onCheckingData: null,
  });
  addTaskInQueue(Queues.reTweets, {
    tweetAnalyzerData,
    checkedTweets: [],
    onCheckingData: null,
  });
};
