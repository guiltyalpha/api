import { getRepository } from 'typeorm';

import { LoyaltyProjectProgress } from '../../../../db/entity';
import { AdditionalProgram, CompletedLoyaltyTask, TweetStatsRecord } from '../../../../shared/interfaces/loyalty';
import { twitterGetListOfTweetStatusService, twitterGetTokenObject } from '../../../../shared/services/socials/twitter';
import { AnalyzingData, tweetAnalyzerService } from '../../../../shared/twitterAnalyzer/tweetAnalyzerService';

export const updateAdditionalProgramProgress = async () => {
  const loyaltyProjectProgress = await getLoyaltyProjectProgressWithAdditionalProgram();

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

  progressGropedByWallet.forEach((progressByWallet) => {
    const analyzingData: AnalyzingData[] = [];
    progressByWallet.loyaltyProjectProgress.forEach((lpp) => {
      const tasks = getTasksWithActiveAdditionalProgram(lpp);
      analyzingData.push(
        ...tasks.map((aTask) => {
          return {
            loyaltyProgressId: lpp.id,
            loyaltyTaskId: aTask.loyaltyTaskId,
            tweetId: aTask.body.additionalProgram.tweetId,
            likes: aTask.body.additionalProgram.likes,
            reTweets: aTask.body.additionalProgram.reTweets,
          };
        }),
      );
    });

    if (analyzingData.length > 0) {
      updatingAdditionalProgramProgress(progressByWallet.wallet, analyzingData);
    }
  });
};

export const endAdditionalProgramHandler = async () => {
  // const loyaltyProjectProgress = await getLoyaltyProjectProgressWithAdditionalProgram();
  // loyaltyProjectProgress.forEach(async (loyaltyProgress) => {
  //   const endedTasksWithAdditionalProgram = getTasksWithEndedAdditionalProgram(loyaltyProgress);
  //   await updatingAdditionalProgramProgress(loyaltyProgress, endedTasksWithAdditionalProgram);
  //   // const { updatedLoyaltyProgress, isChangedValues } = await updatingAdditionalProgramProgress(
  //   //   loyaltyProgress,
  //   //   endedTasksWithAdditionalProgram,
  //   // );
  //   // if (isChangedValues) {
  //   //   await getRepository(LoyaltyProjectProgress).save(updatedLoyaltyProgress);
  //   // }
  // });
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

const updatingAdditionalProgramProgress = async (wallet: string, analyzingData: AnalyzingData[]) => {
  const listOfTweets = analyzingData.map((aData) => aData.tweetId as string);
  const tweetsStatuses = await twitterGetListOfTweetStatusService(wallet, listOfTweets);

  tweetAnalyzerService({
    wallet: wallet,
    tweetIds: listOfTweets,
    tweetsStatuses,
    analyzingData,
  });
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
  if (!additionalProgramData) return;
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
  if (!additionalProgramData) return;
  const usersStats = additionalProgramData.body.additionalProgram[key] as TweetStatsRecord;
  const updatedUsersStats = {
    users: [...usersStats.users, ...newUsers],
    unCheckedUsers: [...usersStats.unCheckedUsers, ...newUsers],
  };
  additionalProgramData.body.additionalProgram[key] = updatedUsersStats;
  await getRepository(LoyaltyProjectProgress)
    .save(progress)
    .catch((error) => {
      console.log(error);
    });
};
