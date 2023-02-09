import {
  CheckedTwitterUsers,
  LoyaltyProjectProgress,
  LoyaltyTask,
  QuestProgress,
  Suggestion,
} from './../../../db/entity';
import { getRepository, In } from 'typeorm';
import { questProgressModel } from '../../../db/models/questProgressModel';
import { logger } from '../../../shared/logger';
import { CompletedLoyaltyTask, LoyaltyTaskType } from '../../../shared/types/interfaces/loyalty';
import { questCompletedFulfilledTasksModel } from '../../../db/models/questCompletedFulfilledTasksModel';
import { questCompletedTasksModel } from '../../../db/models/questCompletedTasksModel';
import { suggestionsModel } from '../../../db/models/suggestionsModel';
import { questCompletedTwitterUnlimitedTasksModel } from '../../../db/models/questCompletedTwitterUnlimitedTasksModel';
import { decryptData } from '../../../shared/crypto';
import { checkedTwitterUsersStatsHistoryModel } from '../../../db/models/checkedTwitterUsersStatsHistoryModel';
import { TweetStatsTypeEnum } from '../../../shared/types/interfaces';
import { getPointsPerActivity } from './updateProgress/helpers';

const log = logger(__filename);

export const transferProgresses = async () => {
  const loyaltyTasks = await getRepository(LoyaltyTask).find();

  const loyaltyProjectProgresses = await getRepository(LoyaltyProjectProgress).find();

  log.info(`start moving progresses, found: ${loyaltyProjectProgresses.length}`);
  for (const [index, lpp] of loyaltyProjectProgresses.entries()) {
    log.info(`index: ${index}/${loyaltyProjectProgresses.length}`);
    const questProgress = await questProgressModel.create({
      investorId: lpp.investorId,
      loyaltyProjectId: lpp.loyaltyProjectId,
    });

    questProgress.earnedPoints = lpp.earnedPoints;
    await questProgressModel.update(questProgress);

    for (const completedTask of lpp.completedLoyaltyTasks) {
      const loyaltyTask = loyaltyTasks.find((lts) => lts.id === completedTask.loyaltyTaskId);
      if (!loyaltyTask) continue;

      switch (loyaltyTask.type) {
        case LoyaltyTaskType.Fulfilled:
          questProgress.earnedPoints += loyaltyTask.points;
          await transferFulfilledTask(questProgress, loyaltyTask, completedTask);
          break;
        case LoyaltyTaskType.Email:
          await transferEmailSuggestion(questProgress, loyaltyTask, completedTask);
          break;
        case LoyaltyTaskType.Suggestion:
          await transferSuggestion(questProgress, loyaltyTask, completedTask);
          break;
        case LoyaltyTaskType.MentionTwitter:
        case LoyaltyTaskType.ReTweetQuoteTwitter:
          await transferTwitterUnlimitedQuestTask(questProgress, loyaltyTask, completedTask);
          break;
        default:
          await transferQuestTask(questProgress, loyaltyTask, completedTask);
          break;
      }
    }
  }
};

const transferFulfilledTask = async (
  questProgress: QuestProgress,
  loyaltyTask: LoyaltyTask,
  completedTask: CompletedLoyaltyTask,
) => {
  if (!completedTask.body.answer) return;
  await questCompletedFulfilledTasksModel.create({
    loyaltyTaskId: loyaltyTask.id,
    questProgressId: questProgress.id,
    answer: completedTask.body.answer,
    completedAt: completedTask.completedAt,
  });
};

const transferEmailSuggestion = async (
  questProgress: QuestProgress,
  loyaltyTask: LoyaltyTask,
  completedTask: CompletedLoyaltyTask,
) => {
  await questCompletedTasksModel.create({
    loyaltyTaskId: loyaltyTask.id,
    questProgressId: questProgress.id,
    completedAt: completedTask.completedAt,
  });

  if (completedTask.body.email && !completedTask.body.description) {
    await suggestionsModel.create({
      questProgressId: questProgress.id,
      loyaltyTaskId: loyaltyTask.id,
      investorId: questProgress.investorId,
      email: decryptData(completedTask.body.email),
      description: 'emailLoyaltyTask',
    });
    return;
  }

  const oldEmailSuggestion = await getRepository(Suggestion).findOne({
    where: {
      investorId: questProgress.investorId,
      loyaltyTaskId: loyaltyTask.id,
      description: 'emailLoyaltyTask',
    },
  });

  if (!oldEmailSuggestion) return;

  await suggestionsModel.create({
    questProgressId: questProgress.id,
    loyaltyTaskId: loyaltyTask.id,
    investorId: questProgress.investorId,
    email: oldEmailSuggestion.email,
    description: 'emailLoyaltyTask',
  });
};
const transferSuggestion = async (
  questProgress: QuestProgress,
  loyaltyTask: LoyaltyTask,
  completedTask: CompletedLoyaltyTask,
) => {
  await questCompletedTasksModel.create({
    loyaltyTaskId: loyaltyTask.id,
    questProgressId: questProgress.id,
    completedAt: completedTask.completedAt,
  });

  if (completedTask.body.email && completedTask.body.description) {
    await suggestionsModel.create({
      questProgressId: questProgress.id,
      loyaltyTaskId: loyaltyTask.id,
      investorId: questProgress.investorId,
      email: decryptData(completedTask.body.email),
      description: completedTask.body.description,
    });
    return;
  }

  const oldSuggestion = await getRepository(Suggestion).findOne({
    where: {
      investorId: questProgress.investorId,
      loyaltyTaskId: loyaltyTask.id,
    },
  });

  if (!oldSuggestion) return;

  await suggestionsModel.create({
    questProgressId: questProgress.id,
    loyaltyTaskId: loyaltyTask.id,
    investorId: questProgress.investorId,
    email: oldSuggestion.email,
    description: oldSuggestion.description,
  });
};

const transferTwitterUnlimitedQuestTask = async (
  questProgress: QuestProgress,
  loyaltyTask: LoyaltyTask,
  completedTask: CompletedLoyaltyTask,
) => {
  if ('additionalProgram' in loyaltyTask.body && loyaltyTask.body.additionalProgram) {
    const taskAdditionalProgram = loyaltyTask.body.additionalProgram;
    const completedAdditionalData = completedTask.body.additionalProgram;
    if (!completedAdditionalData) return;

    const questCompletedUnlimitedTask = await questCompletedTwitterUnlimitedTasksModel.create({
      questProgressId: questProgress.id,
      loyaltyTaskId: loyaltyTask.id,
      tweetId: completedAdditionalData.tweetId || 'undefined',
      investorId: questProgress.investorId,
      unlimitedEarnedPoints: completedAdditionalData.earnedPoints || loyaltyTask.points,
      unlimitedLikesCount: completedAdditionalData.likes?.count || 0,
      unlimitedReTweetsCount: completedAdditionalData.reTweets?.count || 0,
      unlimitedEndAt: completedAdditionalData.additionalProgramEndAt,
      completedAt: completedTask.completedAt,
    });

    const likesCheckedTwitterUsers = await getRepository(CheckedTwitterUsers).find({
      where: {
        twitterId: In(completedAdditionalData.likes?.users || []),
      },
    });
    const reTweetsCheckedTwitterUsers = await getRepository(CheckedTwitterUsers).find({
      where: {
        twitterId: In(completedAdditionalData.reTweets?.users || []),
      },
    });

    await checkedTwitterUsersStatsHistoryModel.create(
      likesCheckedTwitterUsers.map((aCheckedTwitterUser) => {
        return {
          type: TweetStatsTypeEnum.Likes,
          points: Number(
            getPointsPerActivity(taskAdditionalProgram.pointsPerReTweet || 0, aCheckedTwitterUser.score || 0).toFixed(
              3,
            ),
          ),
          checkedTwitterUsers: aCheckedTwitterUser,
          questCompletedTwitterUnlimitedTasksId: questCompletedUnlimitedTask.id,
        };
      }),
    );
    await checkedTwitterUsersStatsHistoryModel.create(
      reTweetsCheckedTwitterUsers.map((aCheckedTwitterUser) => {
        return {
          type: TweetStatsTypeEnum.ReTweets,
          points: Number(
            getPointsPerActivity(taskAdditionalProgram.pointsPerReTweet || 0, aCheckedTwitterUser.score || 0).toFixed(
              3,
            ),
          ),
          checkedTwitterUsers: aCheckedTwitterUser,
          questCompletedTwitterUnlimitedTasksId: questCompletedUnlimitedTask.id,
        };
      }),
    );
    return;
  }

  await questCompletedTwitterUnlimitedTasksModel.create({
    questProgressId: questProgress.id,
    loyaltyTaskId: loyaltyTask.id,
    tweetId: 'undefined',
    investorId: questProgress.investorId,
    unlimitedEarnedPoints: null,
    unlimitedLikesCount: null,
    unlimitedReTweetsCount: null,
    unlimitedEndAt: null,
    completedAt: completedTask.completedAt,
  });
};

const transferQuestTask = async (
  questProgress: QuestProgress,
  loyaltyTask: LoyaltyTask,
  completedTask: CompletedLoyaltyTask,
) => {
  await questCompletedTasksModel.create({
    loyaltyTaskId: loyaltyTask.id,
    questProgressId: questProgress.id,
    completedAt: completedTask.completedAt,
  });
};

export const removeDuplicates = async () => {
  const checkedTwitterUsersRecords = await getRepository(CheckedTwitterUsers).find({
    order: {
      twitterId: 'ASC',
      score: 'ASC',
    },
  });

  log.info(`removing CheckedTwitterUsers duplicates, found ${checkedTwitterUsersRecords.length} records`);

  const uniqueRecords: CheckedTwitterUsers[] = [];

  checkedTwitterUsersRecords.forEach((record) => {
    const isInUniqueRecords = uniqueRecords.find((uniqueRecord) => uniqueRecord.twitterId === record.twitterId);
    if (!isInUniqueRecords) uniqueRecords.push(record);
  });

  log.info(`found unique records: ${uniqueRecords.length}`);

  const uniqueRecordsIdList = uniqueRecords.map((record) => record.id);

  const duplicates = checkedTwitterUsersRecords.filter((record) => !uniqueRecordsIdList.includes(record.id));
  log.info(`found duplicates records: ${duplicates.length}`);
  await getRepository(CheckedTwitterUsers).remove(duplicates);
};
