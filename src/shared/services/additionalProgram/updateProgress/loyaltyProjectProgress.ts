import { getRepository } from 'typeorm';
import { CheckedTwitterUsers, LoyaltyProjectProgress, LoyaltyTask } from '../../../../db/entity';
import { TweetStatsTypeEnum, UserStatsObject } from '../../../interfaces';
import { AdditionalLoyaltyTaskBody, AdditionalProgramProgress, TweetStatsRecord } from '../../../interfaces/loyalty';
import { logger } from '../../../logger';
import { getPointsPerActivity } from './helpers';

const log = logger(__filename);

export const getLoyaltyProjectProgressWithAdditionalProgram = () => {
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

export const getEndedAdditionalProgramLoyaltyProgress = () => {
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

export const getAdditionalProgramData = async (loyaltyProgramProgressId: number, loyaltyTaskId: number) => {
  const progress = await getRepository(LoyaltyProjectProgress).findOne(loyaltyProgramProgressId);
  const additionalProgramData = progress?.completedLoyaltyTasks.find((clt) => clt.loyaltyTaskId === loyaltyTaskId);
  return additionalProgramData?.body.additionalProgram;
};

export const updateTweetStatsAdditionalProgramData = async (
  loyaltyProgramProgressId: number,
  loyaltyTaskId: number,
  key: string,
  newUsers: UserStatsObject[],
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

  const newUniqueUsers = newUsers.filter((user) => !usersStats.users.includes(user.id));

  additionalProgramData.body.additionalProgram[key] = {
    count: usersStats.count + newUniqueUsers.length,
    users: [...usersStats.users, ...newUniqueUsers.map((anUser) => anUser.id)],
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
  type: TweetStatsTypeEnum,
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

  log.info(
    checkedUsers,
    `Save points in progress | loyaltyProgressId: ${loyaltyProgressId} | loyaltyTaskId: ${loyaltyTaskId} | type: ${type}`,
  );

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
