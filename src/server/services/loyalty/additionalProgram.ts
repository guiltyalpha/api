import { LoyaltyTask } from '../../../db/entity';
import {
  AdditionalProgramProgress,
  LoyaltyTaskType,
  MentionTwitterLoyaltyTaskBody,
  AdditionalProgram,
  ReTweetQuoteTwitterLoyaltyTaskBody,
} from '../../../shared/interfaces/loyalty';
import {
  twitterGetMentionsService,
  twitterGetQuoteReTweetsService,
  twitterGetTweetStatusService,
  twitterGetTwitterIdByWalletService,
} from '../../../shared/services/socials/twitter';

export const additionalProgram = async (
  loyaltyTask: LoyaltyTask,
  additionalProgram: AdditionalProgram,
  wallet: string,
): Promise<AdditionalProgramProgress> => {
  const tweetId = await getTweetId(loyaltyTask, wallet);
  const additionalProgramEndAt = getAdditionalProgramEnd(loyaltyTask, additionalProgram);
  const tweetStatus = await twitterGetTweetStatusService(wallet, tweetId);
  const result: AdditionalProgramProgress = {
    tweetId,
    additionalProgramEndAt,
  };
  if (additionalProgram.pointsPerReTweet) result.reTweets = tweetStatus.reTweets;
  if (additionalProgram.pointsPerLike) result.likes = tweetStatus.likes;
  if (additionalProgram.pointsPerComment) result.comments = 0;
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

    const [quoteReTweet] = quoteReTweets
      // .filter((reTweet) => reTweet.userTwitterId === userTwitterId)
      .sort((a, b) => Number(b.createdAt) - Number(a.createdAt));

    return quoteReTweet.tweetId;
  }
  throw new Error('get tweetId gor this task is not implemented');
};

const getAdditionalProgramEnd = (loyaltyTask: LoyaltyTask, additionalProgram: AdditionalProgram) => {
  const NOW = new Date().getTime();
  if (additionalProgram.individualDuration) {
    const endDurationDateTime = new Date(NOW + additionalProgram.individualDuration * 1000);
    if (loyaltyTask.endAt) {
      if (endDurationDateTime > loyaltyTask.endAt) return loyaltyTask.endAt;
      return endDurationDateTime;
    }

    if (endDurationDateTime > loyaltyTask.loyaltyProject.endAt) return loyaltyTask.loyaltyProject.endAt;
    return endDurationDateTime;
  }
  if (loyaltyTask.endAt) return loyaltyTask.endAt;
  return loyaltyTask.loyaltyProject.endAt;
};
