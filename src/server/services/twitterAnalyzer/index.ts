import { addTaskInQueue, Queues } from '../../../shared/services/aws/sqs';
import { TweetAnalyzerDto } from '../../../shared/types/interfaces';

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
