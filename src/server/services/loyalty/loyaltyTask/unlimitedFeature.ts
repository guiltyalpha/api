import { QuestTask } from '../../../../db/entity';
import { twitterApiService } from '../../../../shared/services/apis/twitter/twitterApiService';
import { addTaskInQueue, Queues } from '../../../../shared/services/aws/sqs';
import { AdditionalProgram, LoyaltyTaskType } from '../../../types/interfaces/loyalty';
import { QuoteRetweetTwitterTask } from '../../../../db/entity/v2/QuestTaskBody/TwitterTasks';

export const getTwitterIdForCompletedTask = async (loyaltyTask: QuestTask, investorId: number) => {
  // if (loyaltyTask.type === LoyaltyTaskType.MentionTwitter) {
  //   const loyaltyTaskBody = loyaltyTask.body as MentionTwitterLoyaltyTaskBody;
  //   const mentionList = await twitterApiService.fetchMentions(investorId);
  //   const taskMention = mentionList.find((aMention) =>
  //     aMention.mentionTwitterUserIds.includes(loyaltyTaskBody.mentionUserId),
  //   );
  //   if (!taskMention) throw new Error('started additionalProgram without mention on twitter');
  //   return taskMention.tweetId;
  // }
  if (loyaltyTask.type === LoyaltyTaskType.QuoteReTweetTwitter) {
    const loyaltyTaskBody = loyaltyTask.body as QuoteRetweetTwitterTask;
    const quoteReTweets = await twitterApiService.fetchQuotReTweets(investorId, loyaltyTaskBody.tweetId);

    const [quoteReTweet] = quoteReTweets.sort((a, b) => Number(b.createdAt) - Number(a.createdAt));

    return quoteReTweet.tweetId;
  }

  throw new Error('get tweetId gor this task is not implemented');
};

export const getAdditionalProgramEnd = (loyaltyTask: QuestTask, additionalProgram: AdditionalProgram) => {
  const NOW = new Date().getTime();
  if (additionalProgram.individualDuration) {
    const endDurationDateTime = new Date(NOW + additionalProgram.individualDuration * 1000);

    if (endDurationDateTime > loyaltyTask.project.endAt) return loyaltyTask.project.endAt;
    return endDurationDateTime;
  }
  return loyaltyTask.project.endAt;
};

export const firstTweetStatsCheck = async (
  tweetId: string,
  loyaltyTask: QuestTask,
  additionalProgram: AdditionalProgram,
  investorId: number,
  questProgressId: number,
) => {
  const tweetAnalyzerData = {
    investorId,
    analyzingData: [
      {
        questProgressId,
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
