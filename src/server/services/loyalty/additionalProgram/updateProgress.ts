import { getRepository } from 'typeorm';

import { LoyaltyProjectProgress } from '../../../../db/entity';
import { AdditionalProgram, CompletedLoyaltyTask } from '../../../../shared/interfaces/loyalty';
import {
  MentionTwitterLoyaltyTaskBody,
  ReTweetQuoteTwitterLoyaltyTaskBody,
} from '../../../../shared/interfaces/loyalty/tasks';

import { twitterGetListOfTweetStatusService } from '../../../../shared/services/socials/twitter';

export const updateAdditionalProgramProgress = async () => {
  const loyaltyProjectProgress = await getLoyaltyProjectProgressWithAdditionalProgram();

  loyaltyProjectProgress.forEach(async (loyaltyProgress) => {
    const tasksWithAdditionalProgram = getTasksWithActiveAdditionalProgram(loyaltyProgress);
    if (tasksWithAdditionalProgram.length > 0) {
      const { updatedLoyaltyProgress, isChangedValues } = await updateLoyaltyProgress(
        loyaltyProgress,
        tasksWithAdditionalProgram,
      );
      if (isChangedValues) {
        await getRepository(LoyaltyProjectProgress).save(updatedLoyaltyProgress);
      }
    }
  });
};

export const endAdditionalProgramHandler = async () => {
  const loyaltyProjectProgress = await getLoyaltyProjectProgressWithAdditionalProgram();

  loyaltyProjectProgress.forEach(async (loyaltyProgress) => {
    const endedTasksWithAdditionalProgram = getTasksWithEndedAdditionalProgram(loyaltyProgress);

    if (endedTasksWithAdditionalProgram.length > 0) {
      const { updatedLoyaltyProgress, isChangedValues } = await updateLoyaltyProgress(
        loyaltyProgress,
        endedTasksWithAdditionalProgram,
      );
      if (isChangedValues) {
        await getRepository(LoyaltyProjectProgress).save(updatedLoyaltyProgress);
      }
    }
  });
};

const getLoyaltyProjectProgressWithAdditionalProgram = () => {
  return getRepository(LoyaltyProjectProgress)
    .createQueryBuilder('loyalty_project_progress')
    .where(
      `exists (
    select *
    from jsonb_array_elements(loyalty_project_progress."completedLoyaltyTasks")
    where value -> 'body' -> 'additionalProgram' -> 'additionalProgramEndAt' is not null
  )`,
    )
    .leftJoinAndSelect('loyalty_project_progress.investor', 'investor')
    .leftJoinAndSelect('loyalty_project_progress.loyaltyProject', 'loyaltyProject')
    .leftJoinAndSelect('loyaltyProject.loyaltyTasks', 'loyaltyTasks')
    .getMany();
};

const updateLoyaltyProgress = async (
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
  const tweetsStatuses = await twitterGetListOfTweetStatusService(loyaltyProgress.investor.wallet, listOfTweets);

  tasksWithAdditionalProgram.forEach((taskWithAdditionalProgram) => {
    const loyaltyTask = getLoyaltyTask(taskWithAdditionalProgram.loyaltyTaskId);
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

    const tweetStatus = getTweetStatus(taskWithAdditionalProgram.body.additionalProgram?.tweetId);
    if (!tweetStatus) return;

    if (additionalProgramProgress?.likes && isDifference(additionalProgramProgress.likes, tweetStatus.likes)) {
      additionalProgramProgress.likes = tweetStatus.likes;
      isChangedValues = true;
    }
    if (additionalProgramProgress?.reTweets && isDifference(additionalProgramProgress.reTweets, tweetStatus.reTweets)) {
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
  return { updatedLoyaltyProgress: loyaltyProgress, isChangedValues };
};

const getTasksWithActiveAdditionalProgram = (loyaltyProgress: LoyaltyProjectProgress) => {
  return loyaltyProgress.completedLoyaltyTasks.filter((taskProgress) => {
    return (
      !!taskProgress.body?.additionalProgram?.additionalProgramEndAt &&
      new Date() < new Date(taskProgress.body.additionalProgram.additionalProgramEndAt)
    );
  });
};

const getTasksWithEndedAdditionalProgram = (loyaltyProgress: LoyaltyProjectProgress) => {
  return loyaltyProgress.completedLoyaltyTasks.filter((taskProgress) => {
    const additionalProgramEndAt = taskProgress?.body?.additionalProgram?.additionalProgramEndAt;
    if (!additionalProgramEndAt) return false;
    const additionalProgramEndAtDate = new Date(additionalProgramEndAt);
    const now = new Date();
    return now > additionalProgramEndAtDate && now < new Date(additionalProgramEndAtDate.getTime() + 1 * 60 * 1000);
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
