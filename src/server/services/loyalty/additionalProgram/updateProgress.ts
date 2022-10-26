import { getRepository } from 'typeorm';

import { LoyaltyProjectProgress } from '../../../../db/entity';
import {
  AdditionalProgram,
  MentionTwitterLoyaltyTaskBody,
  ReTweetQuoteTwitterLoyaltyTaskBody,
} from '../../../../shared/interfaces/loyalty';
import { twitterGetListOfTweetStatusService } from '../../../../shared/services/socials/twitter';

export const updateAdditionalProgramProgress = async () => {
  const loyaltyProjectProgress = await getRepository(LoyaltyProjectProgress).find({
    relations: ['investor', 'loyaltyProject', 'loyaltyProject.loyaltyTasks'],
  });

  loyaltyProjectProgress.forEach(async (loyaltyProgress) => {
    const tasksWithAdditionalProgram = getTasksWithAdditionalProgram(loyaltyProgress);
    if (tasksWithAdditionalProgram.length > 0) {
      const listOfTweets = tasksWithAdditionalProgram.map(
        (completedLoyaltyTask) => completedLoyaltyTask.body.additionalProgram.tweetId as string,
      );

      const tweetsStatuses = await twitterGetListOfTweetStatusService(loyaltyProgress.investor.wallet, listOfTweets);
      let isChangedValues = false;
      tasksWithAdditionalProgram.forEach((taskWithAdditionalProgram) => {
        const loyaltyTask = loyaltyProgress.loyaltyProject.loyaltyTasks?.find(
          (loyaltyTask) => loyaltyTask.id === taskWithAdditionalProgram.loyaltyTaskId,
        );
        if (!loyaltyTask) return;
        const { additionalProgram } = loyaltyTask.body as
          | MentionTwitterLoyaltyTaskBody
          | ReTweetQuoteTwitterLoyaltyTaskBody;
        if (!additionalProgram) return;

        const additionalProgramProgress = taskWithAdditionalProgram.body.additionalProgram;
        const totalTaskPoints = calculateTaskAdditionalPoints(
          loyaltyTask.points,
          additionalProgram,
          additionalProgramProgress,
        );

        const tweetStatus = tweetsStatuses.find(
          (tweetStatus) => tweetStatus.id === taskWithAdditionalProgram.body.additionalProgram.tweetId,
        );
        if (!tweetStatus) return;

        if (
          (additionalProgramProgress.likes || additionalProgramProgress.likes === 0) &&
          additionalProgramProgress.likes !== tweetStatus.likes
        ) {
          additionalProgramProgress.likes = tweetStatus.likes;
          isChangedValues = true;
        }
        if (
          (additionalProgramProgress.reTweets || additionalProgramProgress.reTweets === 0) &&
          additionalProgramProgress.reTweets !== tweetStatus.reTweets
        ) {
          additionalProgramProgress.reTweets = tweetStatus.reTweets;
          isChangedValues = true;
        }
        taskWithAdditionalProgram.body.additionalProgram = additionalProgramProgress;
        const updatedTotalTaskPoints = calculateTaskAdditionalPoints(
          loyaltyTask.points,
          additionalProgram,
          additionalProgramProgress,
        );
        if (updatedTotalTaskPoints !== totalTaskPoints) {
          const diff = updatedTotalTaskPoints - totalTaskPoints;
          loyaltyProgress.earnedPoints += diff;
        }
      });
      if (isChangedValues) {
        await getRepository(LoyaltyProjectProgress).save(loyaltyProgress);
      }
    }
  });
};

const getTasksWithAdditionalProgram = (loyaltyProgress: LoyaltyProjectProgress) => {
  return loyaltyProgress.completedLoyaltyTasks.filter((taskProgress) => {
    return (
      !!taskProgress.body?.additionalProgram?.additionalProgramEndAt &&
      new Date() < new Date(taskProgress.body.additionalProgram.additionalProgramEndAt)
    );
  });
};

export const calculateTaskAdditionalPoints = (
  loyaltyTaskPoints: number,
  additionalProgramData: AdditionalProgram,
  additionalProgramResults,
) => {
  const totalLikes = additionalProgramData.pointsPerLike
    ? additionalProgramData.pointsPerLike * additionalProgramResults.likes
    : 0;
  const totalReTweets = additionalProgramData.pointsPerReTweet
    ? additionalProgramData.pointsPerReTweet * additionalProgramResults.reTweets
    : 0;
  return loyaltyTaskPoints + totalLikes + totalReTweets;
};
