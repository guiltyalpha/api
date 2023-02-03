import { LoyaltyProjectProgress } from '../../../../db/entity';
import { calculateTaskOldAdditionalPoints } from '../../../../shared/helpers/oldAdditionalProgramHelper';
import { twitterApiService } from '../../../../shared/services/apis/twitter/twitterApiService';
import { AdditionalLoyaltyTaskBody, CompletedLoyaltyTask } from '../../../../shared/types/interfaces/loyalty';

export const updateOldLoyaltyProgress = async (
  loyaltyProgress: LoyaltyProjectProgress,
  tasksWithAdditionalProgram: CompletedLoyaltyTask[],
) => {
  let isChangedValues = false;

  const getLoyaltyTask = (loyaltyTaskId: number) => {
    return loyaltyProgress.loyaltyProject.loyaltyTasks?.find((loyaltyTask) => loyaltyTask.id === loyaltyTaskId);
  };

  const getTweetStatus = (tweetId: string | undefined) => {
    if (!tweetId) return undefined;
    return tweetsStatuses.find((tweetStatus) => tweetStatus.id === tweetId);
  };

  const isDifference = (valueA, valueB) => {
    return (valueA || valueA === 0) && valueA !== valueB;
  };

  const listOfTweets = tasksWithAdditionalProgram.map(
    (completedLoyaltyTask) => completedLoyaltyTask.body.additionalProgram?.tweetId as string,
  );
  const tweetsStatuses = await twitterApiService.fetchListOfTweetStatus(loyaltyProgress.investorId, listOfTweets);

  tasksWithAdditionalProgram.forEach((taskWithAdditionalProgram) => {
    const loyaltyTask = getLoyaltyTask(taskWithAdditionalProgram.loyaltyTaskId);
    if (!loyaltyTask) return;

    const { additionalProgram } = loyaltyTask.body as AdditionalLoyaltyTaskBody;
    if (!additionalProgram) return;

    const additionalProgramProgress = taskWithAdditionalProgram.body.additionalProgram;

    const totalTaskPoints = calculateTaskOldAdditionalPoints(
      loyaltyTask.points,
      additionalProgram,
      additionalProgramProgress,
    );

    const tweetStatus = getTweetStatus(taskWithAdditionalProgram.body.additionalProgram?.tweetId);
    if (!tweetStatus) return;

    if (
      (additionalProgramProgress?.likes || additionalProgramProgress?.likes === 0) &&
      isDifference(additionalProgramProgress.likes, tweetStatus.likes)
    ) {
      additionalProgramProgress.likes = tweetStatus.likes;
      isChangedValues = true;
    }
    if (
      (additionalProgramProgress?.reTweets || additionalProgramProgress?.reTweets === 0) &&
      isDifference(additionalProgramProgress.reTweets, tweetStatus.reTweets)
    ) {
      additionalProgramProgress.reTweets = tweetStatus.reTweets;
      isChangedValues = true;
    }
    taskWithAdditionalProgram.body.additionalProgram = additionalProgramProgress;
    const updatedTotalTaskPoints = calculateTaskOldAdditionalPoints(
      loyaltyTask.points,
      additionalProgram,
      additionalProgramProgress,
    );
    if (updatedTotalTaskPoints !== totalTaskPoints) {
      const diff = updatedTotalTaskPoints - totalTaskPoints;
      loyaltyProgress.earnedPoints += diff;
    }
  });
  return { updatedLoyaltyProgress: loyaltyProgress, isChangedValues };
};
