import { addTaskInQueue, Queues } from '../../../shared/services/aws/sqs';
import { TweetAnalyzerDto } from '../../../shared/types/interfaces';

export const tweetAnalyzerService = async (tweetAnalyzerDataSet: TweetAnalyzerDto[]) => {
  tweetAnalyzerDataSet.forEach((tweetAnalyzerData) => {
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
  });
};
