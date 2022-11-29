import { LoyaltyTask } from '../../../db/entity';
import { Queues } from '../../interfaces';
import {
  AdditionalProgram,
  AdditionalProgramProgress,
  LoyaltyTaskType,
  MentionTwitterLoyaltyTaskBody,
  ReTweetQuoteTwitterLoyaltyTaskBody,
} from '../../interfaces/loyalty';
import { tweetAnalyzerService } from '../../twitterAnalyzer';
import {
  twitterGetMentionsService,
  twitterGetQuoteReTweetsService,
  twitterGetTweetStatusService,
} from '../socials/twitter';
import { addTaskInQueue } from '../sqs';

export const startAdditionalProgram = async (
  loyaltyTask: LoyaltyTask,
  additionalProgram: AdditionalProgram,
  wallet: string,
  loyaltyProgressId: number,
): Promise<AdditionalProgramProgress> => {
  const tweetId = await getTweetId(loyaltyTask, wallet);
  const additionalProgramEndAt = getAdditionalProgramEnd(loyaltyTask, additionalProgram);
  const result: AdditionalProgramProgress = {
    tweetId,
    additionalProgramEndAt,
  };
  if (additionalProgram.pointsPerReTweet) {
    addTaskInQueue(Queues.reTweets, {
      tweetAnalyzerData: {
        wallet,
        analyzingData: [
          {
            loyaltyProgressId,
            loyaltyTaskId: loyaltyTask.id,
            tweetId,
          },
        ],
      },
      checkedTweets: [],
      onCheckingData: null,
    });
    result.reTweets = { count: 0, users: [] };
  }
  if (additionalProgram.pointsPerLike) {
    addTaskInQueue(Queues.likes, {
      tweetAnalyzerData: {
        wallet,
        analyzingData: [
          {
            loyaltyProgressId,
            loyaltyTaskId: loyaltyTask.id,
            tweetId,
          },
        ],
      },
      checkedTweets: [],
      onCheckingData: null,
    });
    result.likes = { count: 0, users: [] };
  }
  return result;
};

const getTweetId = async (loyaltyTask: LoyaltyTask, wallet: string) => {
  if (loyaltyTask.type === LoyaltyTaskType.MentionTwitter) {
    const loyaltyTaskBody = loyaltyTask.body as MentionTwitterLoyaltyTaskBody;
    const mentionList = await twitterGetMentionsService(wallet);
    const taskMention = mentionList.find((aMention) =>
      aMention.mentionTwitterUserIds.includes(loyaltyTaskBody.mentionUserId),
    );
    if (!taskMention) throw new Error('started additionalProgram without mention on twitter');
    return taskMention.tweetId;
  }
  if (loyaltyTask.type === LoyaltyTaskType.ReTweetQuoteTwitter) {
    const loyaltyTaskBody = loyaltyTask.body as ReTweetQuoteTwitterLoyaltyTaskBody;
    const quoteReTweets = await twitterGetQuoteReTweetsService(wallet, loyaltyTaskBody.tweetId);

    const [quoteReTweet] = quoteReTweets.sort((a, b) => Number(b.createdAt) - Number(a.createdAt));

    return quoteReTweet.tweetId;
  }
  throw new Error('get tweetId gor this task is not implemented');
};

const getAdditionalProgramEnd = (loyaltyTask: LoyaltyTask, additionalProgram: AdditionalProgram) => {
  const NOW = new Date().getTime();
  if (additionalProgram.individualDuration) {
    const endDurationDateTime = new Date(NOW + additionalProgram.individualDuration * 1000);

    if (endDurationDateTime > loyaltyTask.loyaltyProject.endAt) return loyaltyTask.loyaltyProject.endAt;
    return endDurationDateTime;
  }
  return loyaltyTask.loyaltyProject.endAt;
};
