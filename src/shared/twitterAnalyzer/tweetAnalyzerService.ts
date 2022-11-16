import { CompletedLoyaltyTask, TweetStatsRecord, TweetStatus } from '../interfaces/loyalty';
import { tweetStatsQueue } from './twitterQueues';

export interface AnalyzingData {
  loyaltyProgressId: number;
  loyaltyTaskId: number;
  tweetId: string;
  paginationToken?: string;
}

export interface TweetAnalyzerDto {
  wallet: string;
  tweetIds: string[];
  tweetsStatuses: TweetStatus[];
  analyzingData: AnalyzingData[];
}

export interface TweetAnalyzingProgress {
  tweetAnalyzerData: TweetAnalyzerDto;
  checkedTweets: string[];
  onCheckingData: AnalyzingData | null;
}

export interface TweetStatsReturnValue {
  loyaltyProgressId: number;
  loyaltyTaskId: number;
  newUsers: string[];
}

export const tweetAnalyzerService = async (tweetAnalyzerData: TweetAnalyzerDto) => {
  tweetStatsQueue.add('likes', {
    tweetAnalyzerData,
    checkedTweets: [],
    onCheckingData: null,
  } as TweetAnalyzingProgress);
  // get user who reTweeted
  // get user who quoteReTweeted
};
