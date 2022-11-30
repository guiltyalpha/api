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

export const updateAdditionalProgramProgress = async () => {
  const loyaltyProjectProgress = await getLoyaltyProjectProgressWithAdditionalProgram();

  const progressGropedByWallet = groupProgressByWallet(loyaltyProjectProgress);

  progressGropedByWallet.forEach((progressByWallet) => {
    const analyzingData: AnalyzingData[] = [];
    progressByWallet.loyaltyProjectProgress.forEach((lpp) => {
      const tasks = getTasksWithActiveAdditionalProgram(lpp);
      analyzingData.push(
        ...tasks.map((aTask) => {
          const additionalProgram = aTask.body.additionalProgram;
          if (!additionalProgram) throw new Error('checking task without additionalProgram');
          return taskMapperForChecking(lpp.id, aTask.loyaltyTaskId, additionalProgram);
        }),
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

export const endAdditionalProgramHandler = async () => {
  const loyaltyProjectProgress = await getLoyaltyProjectProgressWithAdditionalProgram();
  const progressGropedByWallet = groupProgressByWallet(loyaltyProjectProgress);

  progressGropedByWallet.forEach((progressByWallet) => {
    const analyzingData: AnalyzingData[] = [];
    progressByWallet.loyaltyProjectProgress.forEach((lpp) => {
      const tasks = getTasksWithEndedAdditionalProgram(lpp);
      analyzingData.push(
        ...tasks.map((aTask) => {
          const additionalProgram = aTask.body.additionalProgram;
          if (!additionalProgram) throw new Error('checking task without additionalProgram');
          return taskMapperForChecking(lpp.id, aTask.loyaltyTaskId, additionalProgram);
        }),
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

const taskMapperForChecking = (
  loyaltyProgressId: number,
  loyaltyTaskId: number,
  additionalProgram: AdditionalProgramProgress,
) => {
  return {
    loyaltyProgressId,
    loyaltyTaskId: loyaltyTaskId,
    tweetId: additionalProgram.tweetId,
    likes: additionalProgram.likes,
    reTweets: additionalProgram.reTweets,
  };
};

const getLoyaltyProjectProgressWithAdditionalProgram = () => {
  return getRepository(LoyaltyProjectProgress)
    .createQueryBuilder('loyalty_project_progress')
    .where(
      `exists (
    select *
    from jsonb_array_elements(loyalty_project_progress."completedLoyaltyTasks")
    where value -> 'body' -> 'additionalProgram' -> 'additionalProgramEndAt' is not null
    and
      (value -> 'body' -> 'additionalProgram' -> 'likes' -> 'users' is not null
      or
      value -> 'body' -> 'additionalProgram' -> 'reTweets' -> 'users' is not null)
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

export const getAdditionalProgramData = async (
  loyaltyProgramProgressId: number,
  loyaltyTaskId: number,
): Promise<AdditionalProgramProgress> => {
  const progress = await getRepository(LoyaltyProjectProgress).findOne(loyaltyProgramProgressId);
  const additionalProgramData = progress?.completedLoyaltyTasks.find((clt) => clt.loyaltyTaskId === loyaltyTaskId);
  if (!additionalProgramData || !additionalProgramData.body.additionalProgram)
    throw new Error(
      `does not additionalProgramData or not additionalProgramData.body.additionalProgram, loyaltyTaskId:${loyaltyTaskId}`,
    );
  return additionalProgramData.body.additionalProgram;
};

export const updateTweetStatsAdditionalProgramData = async (
  loyaltyProgramProgressId: number,
  loyaltyTaskId: number,
  key: string,
  newUsers: string[],
) => {
  const progress = await getRepository(LoyaltyProjectProgress).findOneOrFail(loyaltyProgramProgressId);
  const additionalProgramProgress = progress.completedLoyaltyTasks.find((clt) => clt.loyaltyTaskId === loyaltyTaskId);
  if (!additionalProgramProgress)
    throw new Error(`additionalProgramProgress does not found, loyaltyTaskId:${loyaltyTaskId}`);
  const additionalProgram = additionalProgramProgress.body.additionalProgram;
  if (!additionalProgram)
    throw new Error(`additionalProgramProgress without additionalProgram, loyaltyTaskId:${loyaltyTaskId}`);
  additionalProgram[key] = {
    count: additionalProgram[key].count + newUsers.length,
    users: [...additionalProgram[key].users, ...newUsers],
  };
  await getRepository(LoyaltyProjectProgress).save(progress);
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
  const additionalProgramProgressBody = loyaltyTaskProgress.body as AdditionalProgramProgress;
  additionalProgramProgressBody.earnedPoints = Number(
    ((additionalProgramProgressBody.earnedPoints || 0) + newEarnedPoints).toFixed(3),
  );
  loyaltyProgress.earnedPoints = Number((loyaltyProgress.earnedPoints + newEarnedPoints).toFixed(3));

  await getRepository(LoyaltyProjectProgress).save(loyaltyProgress);
};

const getPointsPerActivity = (points: number, cap: number) => {
  if (cap < 0.75) return points;
  return Number((points - points * cap).toFixed(3));
};
