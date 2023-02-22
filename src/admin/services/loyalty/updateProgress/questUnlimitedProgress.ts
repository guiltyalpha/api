import { CheckedTwitterUsers, QuestCompletedTwitterUnlimitedTasks } from '../../../../db/entity';
import { checkedTwitterUsersStatsHistoryModel } from '../../../../db/models/checkedTwitterUsersStatsHistoryModel';
import { loyaltyTaskModel } from '../../../../db/models/loyaltyTaskModel';
import { questCompletedTwitterUnlimitedTasksModel } from '../../../../db/models/questCompletedTwitterUnlimitedTasksModel';
import { questProgressModel } from '../../../../db/models/questProgressModel';
import { logger } from '../../../../shared/logger';
import { AnalyzingData, TweetStatsTypeEnum } from '../../../../shared/types/interfaces';
import { AdditionalLoyaltyTaskBody } from '../../../../shared/types/interfaces/loyalty';
import { getPointsPerActivity } from './helpers';

const log = logger(__filename);

const activityTypes = {
  likes: 'pointsPerLike',
  reTweets: 'pointsPerReTweet',
};

export const storeInProgressQuestUnlimitedStats = async (
  questCompletedUnlimitedTaskId: number,
  loyaltyTaskId: number,
  type: TweetStatsTypeEnum,
  checkedTwitterUsersList: CheckedTwitterUsers[],
) => {
  const loyaltyTask = await loyaltyTaskModel.getByLoyaltyTaskId(loyaltyTaskId);
  if (!loyaltyTask) return;
  const { additionalProgram } = loyaltyTask.body as AdditionalLoyaltyTaskBody;
  if (!additionalProgram) return;

  const activityType = activityTypes[type];

  const newEarnedPoints = checkedTwitterUsersList.reduce((prevVal, user) => {
    const pointsPerActivity = Number(
      getPointsPerActivity(additionalProgram[activityType] || 0, user.score || 1).toFixed(3),
    );
    return Number((prevVal + pointsPerActivity).toFixed(3));
  }, 0);

  await checkedTwitterUsersStatsHistoryModel.create(
    checkedTwitterUsersList.map((aCheckedTwitterUser) => {
      return {
        type,
        points: Number(
          getPointsPerActivity(additionalProgram[activityType] || 0, aCheckedTwitterUser.score || 0).toFixed(3),
        ),
        checkedTwitterUsers: aCheckedTwitterUser,
        questCompletedTwitterUnlimitedTasksId: questCompletedUnlimitedTaskId,
      };
    }),
  );

  if (newEarnedPoints > 0) {
    log.info(
      `Save points:${newEarnedPoints}  in progress | questCompletedUnlimitedTaskId: ${questCompletedUnlimitedTaskId} | loyaltyTaskId: ${loyaltyTaskId} | type: ${type}`,
    );

    const questUnlimitedProgress =
      await questCompletedTwitterUnlimitedTasksModel.getByQuestCompletedUnlimitedTaskIdAndLoyaltyTaskId(
        questCompletedUnlimitedTaskId,
        loyaltyTaskId,
      );

    if (!questUnlimitedProgress || !questUnlimitedProgress.unlimitedEarnedPoints) return;

    questUnlimitedProgress.unlimitedEarnedPoints = Number(
      (questUnlimitedProgress.unlimitedEarnedPoints + newEarnedPoints).toFixed(3),
    );
    await questCompletedTwitterUnlimitedTasksModel.update(questUnlimitedProgress);

    // save in total progress
    const questProgress = await questProgressModel.getByQuestProgressId(questUnlimitedProgress.questProgressId);
    if (!questProgress) return;
    questProgress.earnedPoints = Number((questProgress.earnedPoints + newEarnedPoints).toFixed(3));
    await questProgressModel.update(questProgress);
  }
};

export const storeInProgressUsersCountQuestUnlimitedStats = async (
  questCompletedUnlimitedTaskId: number,
  loyaltyTaskId: number,
  type: TweetStatsTypeEnum,
  usersCount: number,
) => {
  const activityCountKeys = {
    likes: 'unlimitedLikesCount',
    reTweets: 'unlimitedReTweetsCount',
  };

  const activityCountKey = activityCountKeys[type];

  const questUnlimitedProgress =
    await questCompletedTwitterUnlimitedTasksModel.getByQuestCompletedUnlimitedTaskIdAndLoyaltyTaskId(
      questCompletedUnlimitedTaskId,
      loyaltyTaskId,
    );

  if (!questUnlimitedProgress || questUnlimitedProgress[activityCountKey] === undefined) return;

  questUnlimitedProgress[activityCountKey] += usersCount;
  await questCompletedTwitterUnlimitedTasksModel.update(questUnlimitedProgress);
};

export const groupProgressByInvestor = (
  aQuestProgress: QuestCompletedTwitterUnlimitedTasks[],
): {
  investorId: number;
  analyzingData: AnalyzingData[];
}[] => {
  const progressGropedByInvestor: { investorId: number; analyzingData: AnalyzingData[] }[] = [];

  aQuestProgress.forEach((aQuestProgress) => {
    const isInGropedList = progressGropedByInvestor.find((pgi) => pgi.investorId === aQuestProgress.investorId);
    if (isInGropedList) {
      isInGropedList.analyzingData.push({
        questCompletedUnlimitedTaskId: aQuestProgress.id,
        loyaltyTaskId: aQuestProgress.loyaltyTaskId,
        tweetId: aQuestProgress.tweetId,
      });
      return;
    }

    progressGropedByInvestor.push({
      investorId: aQuestProgress.investorId,
      analyzingData: [
        {
          questCompletedUnlimitedTaskId: aQuestProgress.id,
          loyaltyTaskId: aQuestProgress.loyaltyTaskId,
          tweetId: aQuestProgress.tweetId,
        },
      ],
    });
  });

  return progressGropedByInvestor;
};

export const updateEndUnlimitedProgramDate = async (loyaltyTasksIds: number[], newProjectEnd: Date) => {
  const completedUnlimitedProgresses = await questCompletedTwitterUnlimitedTasksModel.getByLoyaltyTaskIds(
    loyaltyTasksIds,
  );
  const updatedCompletedUnlimitedProgresses = completedUnlimitedProgresses.map((aProgress) => {
    aProgress.unlimitedEndAt = newProjectEnd;
    return aProgress;
  });
  await questCompletedTwitterUnlimitedTasksModel.updateMany(updatedCompletedUnlimitedProgresses);
};
