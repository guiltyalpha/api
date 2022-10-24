import { getRepository } from 'typeorm';
import { LoyaltyProjectProgress } from '../../../../db/entity';
import { AdditionalProgram } from '../../../../shared/interfaces/loyalty';
import { twitterGetListOfTweetStatusService } from '../../../../shared/services/socials/twitter';

export const updateAdditionalProgramProgress = async () => {
  const loyaltyProjectProgress = await getRepository(LoyaltyProjectProgress).find({
    relations: ['investor', 'loyaltyProject'],
  });

  loyaltyProjectProgress.forEach(async (loyaltyProgress) => {
    const tasksWithAdditionalProgram = getTasksWithAdditionalProgram(loyaltyProgress);
    if (!!tasksWithAdditionalProgram) {
      const listOfTweets = tasksWithAdditionalProgram.map(
        (completedLoyaltyTask) => completedLoyaltyTask.body.additionalProgram.tweetId as string,
      );

      const tweetsStatuses = await twitterGetListOfTweetStatusService(loyaltyProgress.investor.wallet, listOfTweets);
      let isChangedValues = false;
      tasksWithAdditionalProgram.forEach((taskWithAdditionalProgram) => {
        const tweetStatus = tweetsStatuses.find(
          (tweetStatus) => tweetStatus.id === taskWithAdditionalProgram.body.additionalProgram.tweetId,
        );
        if (!tweetStatus) return;

        const additionalProgram = taskWithAdditionalProgram.body.additionalProgram;

        if (
          (additionalProgram.likes || additionalProgram.likes === 0) &&
          additionalProgram.likes !== tweetStatus.likes
        ) {
          additionalProgram.likes = tweetStatus.likes;
          isChangedValues = true;
        }
        if (
          (additionalProgram.reTweets || additionalProgram.reTweets === 0) &&
          additionalProgram.reTweets !== tweetStatus.reTweets
        ) {
          additionalProgram.reTweets = tweetStatus.reTweets;
          isChangedValues = true;
        }
        taskWithAdditionalProgram.body.additionalProgram = additionalProgram;
      });
      if (isChangedValues) {
        // const totalTaskPoints = calculateTaskAdditionalPoints(
        //   loyaltyProgress. loyaltyTask.points,
        //   loyaltyTaskBody.additionalProgram,
        //   completedTaskData.body.additionalProgram,
        // );
        await getRepository(LoyaltyProjectProgress).update(loyaltyProgress.id, loyaltyProgress);
      }
    }
  });
};

const getTasksWithAdditionalProgram = (loyaltyProgress: LoyaltyProjectProgress) => {
  return loyaltyProgress.completedLoyaltyTasks.filter((taskProgress) => {
    return (
      !!taskProgress.body.additionalProgram.additionalProgramEndAt &&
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
