import { Queues } from '../interfaces';
import { addTaskInQueue } from '../services/sqs';

export interface AnalyzingData {
  loyaltyProgressId: number;
  loyaltyTaskId: number;
  tweetId: string;
  paginationToken?: string;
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
  uncheckedUsers: {
    id: string;
    username: string;
  }[];
}

export const tweetAnalyzerService = async (tweetAnalyzerData: TweetAnalyzerDto) => {
  addTaskInQueue(Queues.Likes, {
    tweetAnalyzerData,
    checkedTweets: [],
    onCheckingData: null,
  });
  // get user who reTweeted
  // get user who quoteReTweeted
};
