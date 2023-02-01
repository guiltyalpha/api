import { LoyaltyTask } from '../../../../db/entity';
import { twitterApiService } from '../../../../shared/services/apis/twitter/twitterApiService';
import { addTaskInQueue, Queues } from '../../../../shared/services/aws/sqs';
import { TweetAnalyzerDto } from '../../../../shared/types/interfaces';
import { AdditionalProgram, LoyaltyTaskType } from '../../../../shared/types/interfaces/loyalty';
import {
  MentionTwitterLoyaltyTaskBody,
  ReTweetQuoteTwitterLoyaltyTaskBody,
} from '../../../../shared/types/interfaces/loyalty/tasks';

export const getTwitterIdForCompletedTask = async (loyaltyTask: LoyaltyTask, investorId: number) => {
  if (loyaltyTask.type === LoyaltyTaskType.MentionTwitter) {
    const loyaltyTaskBody = loyaltyTask.body as MentionTwitterLoyaltyTaskBody;
    const mentionList = await twitterApiService.fetchMentions(investorId);
    const taskMention = mentionList.find((aMention) =>
      aMention.mentionTwitterUserIds.includes(loyaltyTaskBody.mentionUserId),
    );
    if (!taskMention) throw new Error('started additionalProgram without mention on twitter');
    return taskMention.tweetId;
  }
  if (loyaltyTask.type === LoyaltyTaskType.ReTweetQuoteTwitter) {
    const loyaltyTaskBody = loyaltyTask.body as ReTweetQuoteTwitterLoyaltyTaskBody;
    const quoteReTweets = await twitterApiService.fetchQuotReTweets(investorId, loyaltyTaskBody.tweetId);

    const [quoteReTweet] = quoteReTweets.sort((a, b) => Number(b.createdAt) - Number(a.createdAt));

    return quoteReTweet.tweetId;
  }

  throw new Error('get tweetId gor this task is not implemented');
};

export const getAdditionalProgramEnd = (loyaltyTask: LoyaltyTask, additionalProgram: AdditionalProgram) => {
  const NOW = new Date().getTime();
  if (additionalProgram.individualDuration) {
    const endDurationDateTime = new Date(NOW + additionalProgram.individualDuration * 1000);

    if (endDurationDateTime > loyaltyTask.loyaltyProject.endAt) return loyaltyTask.loyaltyProject.endAt;
    return endDurationDateTime;
  }
  return loyaltyTask.loyaltyProject.endAt;
};

export const firstTweetStatsCheck = async (
  tweetId: string,
  loyaltyTask: LoyaltyTask,
  additionalProgram: AdditionalProgram,
  investorId: number,
  loyaltyProgressId: number,
) => {
  const tweetAnalyzerData = {
    investorId,
    analyzingData: [
      {
        loyaltyProgressId,
        loyaltyTaskId: loyaltyTask.id,
        tweetId,
      },
    ],
  };

  if (additionalProgram.pointsPerReTweet) {
    addTaskInQueue(Queues.reTweets, {
      tweetAnalyzerData,
      checkedTweets: [],
      onCheckingData: null,
    });
  }
  if (additionalProgram.pointsPerLike) {
    addTaskInQueue(Queues.likes, {
      tweetAnalyzerData,
      checkedTweets: [],
      onCheckingData: null,
    });
  }
};
