import { getRepository } from 'typeorm';
import { CheckedTwitterUsers, LoyaltyProjectProgress, LoyaltyTask } from '../../../db/entity';
import { AnalyzingData } from '../../interfaces';
import {
  AdditionalLoyaltyTaskBody,
  AdditionalProgram,
  AdditionalProgramProgress,
  TweetStatsRecord,
} from '../../interfaces/loyalty';
import { tweetAnalyzerService } from '../../twitterAnalyzer';

export const updateAdditionalProgramProgress = async () => {
  if (isTimeForPurge()) {
    await purgeAdditionalProgramStatsUsers();
  }

  const loyaltyProjectProgress = await getLoyaltyProjectProgressWithAdditionalProgram();
  handleProgresses(loyaltyProjectProgress);
};

export const endAdditionalProgramHandler = async () => {
  const loyaltyProjectProgress = await getEndedAdditionalProgramLoyaltyProgress();

  if (loyaltyProjectProgress.length === 0) return;

  await purgeAdditionalProgramStatsUsers(loyaltyProjectProgress);
  handleProgresses(loyaltyProjectProgress);
};

const handleProgresses = (loyaltyProjectProgress: LoyaltyProjectProgress[]) => {
  const progressGropedByWallet = groupProgressByWallet(loyaltyProjectProgress);

  progressGropedByWallet.forEach((progressByWallet) => {
    const analyzingData: AnalyzingData[] = [];
    progressByWallet.loyaltyProjectProgress.forEach((lpp) => {
      const tasks = getTasksWithEndedAdditionalProgram(lpp);
      analyzingData.push(
        ...tasks
          .filter(
            (aTask) =>
              !!aTask.body.additionalProgram &&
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
      const tasks = getTasksWithActiveAdditionalProgram(lpp);
      tasks.forEach((task) => {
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
  additionalProgramData.body.additionalProgram[key] = {
    count: usersStats.count + newUsers.length,
    users: [...usersStats.users, ...newUsers],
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
  if (cap < 0.85) return points;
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
