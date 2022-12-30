import { getRepository } from 'typeorm';
import { CheckedTwitterUsers, LoyaltyProjectProgress, LoyaltyTask } from '../../../db/entity';
import { AnalyzingData } from '../../interfaces';
import {
  AdditionalLoyaltyTaskBody,
  AdditionalProgram,
  AdditionalProgramProgress,
  CompletedLoyaltyTask,
  TweetStatsRecord,
} from '../../interfaces/loyalty';
import { tweetAnalyzerService } from '../../twitterAnalyzer';
import { twitterGetListOfTweetStatusService } from '../socials/twitter';

export const updateAdditionalProgramProgress = async () => {
  if (isTimeForPurge()) {
    await purgeAdditionalProgramStatsUsers();
  }

  const loyaltyProjectProgress = await getLoyaltyProjectProgressWithAdditionalProgram();
  handleProgresses(loyaltyProjectProgress);

  // handle tasks without analyze
  oldHandlerProgress(loyaltyProjectProgress);
};

export const endAdditionalProgramHandler = async () => {
  const loyaltyProjectProgress = await getEndedAdditionalProgramLoyaltyProgress();

  if (loyaltyProjectProgress.length === 0) return;

  await purgeAdditionalProgramStatsUsers(loyaltyProjectProgress);
  handleProgresses(loyaltyProjectProgress);

  // handle tasks without analyze
  oldHandlerProgress(loyaltyProjectProgress);
};

const handleProgresses = (loyaltyProjectProgress: LoyaltyProjectProgress[]) => {
  const progressGropedByWallet = groupProgressByWallet(loyaltyProjectProgress);

  progressGropedByWallet.forEach((progressByWallet) => {
    const analyzingData: AnalyzingData[] = [];
    progressByWallet.loyaltyProjectProgress.forEach((lpp) => {
      analyzingData.push(
        ...lpp.completedLoyaltyTasks
          .filter(
            (aTask) =>
              aTask.body &&
              aTask.body.additionalProgram &&
              (typeof aTask.body.additionalProgram.likes !== 'number' ||
                typeof aTask.body.additionalProgram.reTweets !== 'number'),
          )
          .map((aTask) => taskMapperForChecking(lpp.id, aTask.loyaltyTaskId, aTask.body.additionalProgram)),
      );
    });

    if (analyzingData.length > 0) {
      tweetAnalyzerService({
        wallet: progressByWallet.wallet,
        analyzingData,
      });
    }
  });
};

const isTimeForPurge = () => {
  const NOW = new Date();
  const hoursNow = NOW.getHours();
  const minNow = NOW.getMinutes();
  return [12, 0].includes(hoursNow) && minNow === 0;
};

const purgeAdditionalProgramStatsUsers = async (loyaltyProjectProgress?: LoyaltyProjectProgress[]) => {
  if (!loyaltyProjectProgress) loyaltyProjectProgress = await getLoyaltyProjectProgressWithAdditionalProgram();

  await Promise.all(
    loyaltyProjectProgress.map(async (lpp) => {
      let totalEarnedPoints = 0;
      lpp.completedLoyaltyTasks
        .filter(
          (aTask) =>
            aTask.body &&
            aTask.body.additionalProgram &&
            (typeof aTask.body.additionalProgram.likes !== 'number' ||
              typeof aTask.body.additionalProgram.reTweets !== 'number'),
        )
        .forEach((task) => {
          if (!task.body.additionalProgram) return;

          const loyaltyTask = lpp.loyaltyProject.loyaltyTasks?.find(
            (loyaltyTask) => loyaltyTask.id === task.loyaltyTaskId,
          );

          if (!loyaltyTask) return;

          totalEarnedPoints += task.body.additionalProgram?.earnedPoints
            ? task.body.additionalProgram?.earnedPoints - loyaltyTask.points
            : 0;
          totalEarnedPoints = Number(totalEarnedPoints.toFixed(3));
          task.body.additionalProgram.earnedPoints = loyaltyTask.points;
          task.body.additionalProgram.likes = { count: 0, users: [] };
          task.body.additionalProgram.reTweets = { count: 0, users: [] };
        });

      lpp.earnedPoints = Number((lpp.earnedPoints - totalEarnedPoints).toFixed(3));

      await getRepository(LoyaltyProjectProgress).save(lpp);
    }),
  );
};

const groupProgressByWallet = (loyaltyProjectProgress: LoyaltyProjectProgress[]) => {
  const progressGropedByWallet: { wallet: string; loyaltyProjectProgress: LoyaltyProjectProgress[] }[] = [];

  loyaltyProjectProgress.forEach((lpp) => {
    const isInGropedList = progressGropedByWallet.find((pgw) => pgw.wallet === lpp.investor.wallet);
    if (isInGropedList) {
      isInGropedList.loyaltyProjectProgress.push(lpp);
      return;
    }

    progressGropedByWallet.push({
      wallet: lpp.investor.wallet,
      loyaltyProjectProgress: [lpp],
    });
  });

  return progressGropedByWallet;
};

const taskMapperForChecking = (loyaltyProgressId: number, loyaltyTaskId: number, additionalProgram) => {
  return {
    loyaltyProgressId,
    loyaltyTaskId,
    tweetId: additionalProgram.tweetId,
    likes: additionalProgram.likes,
    reTweets: additionalProgram.reTweets,
  };
};

const getEndedAdditionalProgramLoyaltyProgress = () => {
  return getRepository(LoyaltyProjectProgress)
    .createQueryBuilder('loyalty_project_progress')
    .where(
      `exists (
        select *
        from (
          select value -> 'body' -> 'additionalProgram' ->> 'additionalProgramEndAt' as DATE
          from loyalty_project_progress, jsonb_array_elements(loyalty_project_progress."completedLoyaltyTasks")
          where value -> 'body' -> 'additionalProgram' -> 'additionalProgramEndAt' is not null
        ) t
        where to_date(t.date, 'YYYY-MM-DD"T"HH24:MI:SS"Z"') > now() and to_date(t.date, 'YYYY-MM-DD"T"HH24:MI:SS"Z"') < now() + interval '1 minute'
  )`,
    )
    .leftJoinAndSelect('loyalty_project_progress.investor', 'investor')
    .leftJoinAndSelect('loyalty_project_progress.loyaltyProject', 'loyaltyProject')
    .leftJoinAndSelect('loyaltyProject.loyaltyTasks', 'loyaltyTasks')
    .getMany();
};

const getLoyaltyProjectProgressWithAdditionalProgram = () => {
  return getRepository(LoyaltyProjectProgress)
    .createQueryBuilder('loyalty_project_progress')
    .where(
      `exists (
        select *
        from (
          select value -> 'body' -> 'additionalProgram' ->> 'additionalProgramEndAt' as DATE
          from loyalty_project_progress, jsonb_array_elements(loyalty_project_progress."completedLoyaltyTasks")
          where value -> 'body' -> 'additionalProgram' -> 'additionalProgramEndAt' is not null
        ) t
        where to_date(t.date, 'YYYY-MM-DD"T"HH24:MI:SS"Z"') > now()
  )`,
    )
    .leftJoinAndSelect('loyalty_project_progress.investor', 'investor')
    .leftJoinAndSelect('loyalty_project_progress.loyaltyProject', 'loyaltyProject')
    .leftJoinAndSelect('loyaltyProject.loyaltyTasks', 'loyaltyTasks')
    .getMany();
};

export const getAdditionalProgramData = async (loyaltyProgramProgressId: number, loyaltyTaskId: number) => {
  const progress = await getRepository(LoyaltyProjectProgress).findOne(loyaltyProgramProgressId);
  const additionalProgramData = progress?.completedLoyaltyTasks.find((clt) => clt.loyaltyTaskId === loyaltyTaskId);
  return additionalProgramData?.body.additionalProgram;
};

export const updateStructureAdditionalProgramData = async (
  loyaltyProgramProgressId: number,
  loyaltyTaskId: number,
  key: string,
  data: TweetStatsRecord,
) => {
  const progress = await getRepository(LoyaltyProjectProgress).findOneOrFail(loyaltyProgramProgressId);
  const additionalProgramData = progress.completedLoyaltyTasks.find((clt) => clt.loyaltyTaskId === loyaltyTaskId);
  if (
    !additionalProgramData ||
    !additionalProgramData?.body.additionalProgram ||
    !additionalProgramData?.body.additionalProgram[key]
  )
    return;
  additionalProgramData.body.additionalProgram[key] = data;
  await getRepository(LoyaltyProjectProgress)
    .save(progress)
    .catch((error) => {
      console.log(error);
    });
};

export const updateTweetStatsAdditionalProgramData = async (
  loyaltyProgramProgressId: number,
  loyaltyTaskId: number,
  key: string,
  newUsers: string[],
) => {
  const progress = await getRepository(LoyaltyProjectProgress).findOneOrFail(loyaltyProgramProgressId);
  const additionalProgramData = progress.completedLoyaltyTasks.find((clt) => clt.loyaltyTaskId === loyaltyTaskId);
  if (
    !additionalProgramData ||
    !additionalProgramData?.body.additionalProgram ||
    !additionalProgramData?.body.additionalProgram[key]
  )
    return;
  const usersStats = additionalProgramData.body.additionalProgram[key] as TweetStatsRecord;

  const newUniqueUsers = newUsers.filter((userId) => !usersStats.users.includes(userId));

  additionalProgramData.body.additionalProgram[key] = {
    count: usersStats.count + newUniqueUsers.length,
    users: [...usersStats.users, ...newUniqueUsers],
  };

  await getRepository(LoyaltyProjectProgress)
    .save(progress)
    .catch((error) => {
      console.log(error);
    });
};

export const updateLoyaltyAdditionalProgramProgress = async (
  loyaltyProgressId: number,
  loyaltyTaskId: number,
  checkedUsers: CheckedTwitterUsers[],
  type: 'likes' | 'reTweets',
) => {
  const activityTypes = {
    likes: 'pointsPerLike',
    reTweets: 'pointsPerReTweet',
  };
  const activityType = activityTypes[type];
  const loyaltyTask = await getRepository(LoyaltyTask).findOne(loyaltyTaskId);
  if (!loyaltyTask) return;
  const { additionalProgram } = loyaltyTask.body as AdditionalLoyaltyTaskBody;
  if (!additionalProgram) return;

  const newEarnedPoints = checkedUsers.reduce((prevVal, user) => {
    return prevVal + getPointsPerActivity(additionalProgram[activityType] || 0, user.score);
  }, 0);

  const loyaltyProgress = await getRepository(LoyaltyProjectProgress).findOne(loyaltyProgressId);
  if (!loyaltyProgress) return;

  const loyaltyTaskProgress = loyaltyProgress.completedLoyaltyTasks.find((clt) => clt.loyaltyTaskId === loyaltyTaskId);
  // as AdditionalProgramProgress
  if (!loyaltyTaskProgress) return;
  const additionalProgramProgressBody = loyaltyTaskProgress.body.additionalProgram as AdditionalProgramProgress;
  additionalProgramProgressBody.earnedPoints = Number(
    ((additionalProgramProgressBody.earnedPoints || 0) + newEarnedPoints).toFixed(3),
  );
  loyaltyProgress.earnedPoints = Number((loyaltyProgress.earnedPoints + newEarnedPoints).toFixed(3));

  await getRepository(LoyaltyProjectProgress).save(loyaltyProgress);
};

const getPointsPerActivity = (points: number, cap: number) => {
  if (cap > 0.85) return 0;
  return Number((points - points * cap).toFixed(3));
};

export const calculateTaskOldAdditionalPoints = (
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

const updateOldLoyaltyProgress = async (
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

export const oldHandlerProgress = (loyaltyProjectProgress: LoyaltyProjectProgress[]) => {
  // handle tasks without analyze
  loyaltyProjectProgress.forEach(async (loyaltyProgress) => {
    const tasksWithAdditionalProgram = loyaltyProgress.completedLoyaltyTasks.filter(
      (aTask) =>
        aTask.body &&
        aTask.body.additionalProgram &&
        (typeof aTask.body.additionalProgram.likes === 'number' ||
          typeof aTask.body.additionalProgram.reTweets === 'number'),
    );
    if (tasksWithAdditionalProgram.length > 0) {
      const { updatedLoyaltyProgress, isChangedValues } = await updateOldLoyaltyProgress(
        loyaltyProgress,
        tasksWithAdditionalProgram,
      );
      if (isChangedValues) {
        await getRepository(LoyaltyProjectProgress).save(updatedLoyaltyProgress);
      }
    }
  });
};
