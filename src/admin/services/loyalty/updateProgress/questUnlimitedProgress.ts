import { CheckedTwitterUsers, QuestCompletedTwitterUnlimitedTasks } from '../../../../db/entity';
import { checkedTwitterUsersStatsHistoryModel } from '../../../../db/models/checkedTwitterUsersStatsHistoryModel';
import { loyaltyTaskModel } from '../../../../db/models/loyaltyTaskModel';
import { questCompletedTwitterUnlimitedTasksModel } from '../../../../db/models/questCompletedTwitterUnlimitedTasksModel';
import { logger } from '../../../../shared/logger';
import { AnalyzingData, TweetStatsTypeEnum } from '../../../../shared/types/interfaces';
import { AdditionalLoyaltyTaskBody } from '../../../../shared/types/interfaces/loyalty';
import { getPointsPerActivity } from './helpers';

const log = logger(__filename);

const activityTypes = {
  likes: 'pointsPerLike',
  reTweets: 'pointsPerReTweet',
};

export const getQuestUnlimitedProgresses = async () => {
  const activeQuests = await questCompletedTwitterUnlimitedTasksModel.getForChecking();
  return groupProgressByInvestor(activeQuests);
};

export const storeInProgressQuestUnlimitedStats = async (
  questProgressId: number,
  loyaltyTaskId: number,
  type: TweetStatsTypeEnum,
  checkedTwitterUsersList: CheckedTwitterUsers[],
) => {
  const loyaltyTask = await loyaltyTaskModel.getByLoyaltyTaskId(loyaltyTaskId);
  if (!loyaltyTask) return;
  const { additionalProgram } = loyaltyTask.body as AdditionalLoyaltyTaskBody;
  if (!additionalProgram) return;

  log.info(
    `Save points in progress | loyaltyProgressId: ${questProgressId} | loyaltyTaskId: ${loyaltyTaskId} | type: ${type}`,
  );

  const activityType = activityTypes[type];

  const newEarnedPoints = checkedTwitterUsersList.reduce((prevVal, user) => {
    return Number(prevVal + getPointsPerActivity(additionalProgram[activityType] || 0, user.score || 0).toFixed(3));
  }, 0);

  await checkedTwitterUsersStatsHistoryModel.create(
    checkedTwitterUsersList.map((aCheckedTwitterUser) => {
      return {
        type,
        points: Number(
          getPointsPerActivity(additionalProgram[activityType] || 0, aCheckedTwitterUser.score || 0).toFixed(3),
        ),
        checkedTwitterUsers: aCheckedTwitterUser,
        questCompletedTwitterUnlimitedTasksId: questProgressId,
      };
    }),
  );

  const questProgress = await questCompletedTwitterUnlimitedTasksModel.getByQuestProgressIdAndLoyaltyTaskId(
    questProgressId,
    loyaltyTaskId,
  );

  if (!questProgress || !questProgress.unlimitedEarnedPoints) return;

  questProgress.unlimitedEarnedPoints = Number((questProgress.unlimitedEarnedPoints + newEarnedPoints).toFixed(3));
  await questCompletedTwitterUnlimitedTasksModel.update(questProgress);
};

export const storeInProgressUsersCountQuestUnlimitedStats = async (
  questProgressId: number,
  loyaltyTaskId: number,
  type: TweetStatsTypeEnum,
  usersCount: number,
) => {
  const activityCountKeys = {
    likes: 'unlimitedLikesCount',
    reTweets: 'unlimitedReTweetsCount',
  };

  const activityCountKey = activityCountKeys[type];

  const questProgress = await questCompletedTwitterUnlimitedTasksModel.getByQuestProgressIdAndLoyaltyTaskId(
    questProgressId,
    loyaltyTaskId,
  );

  if (!questProgress || !questProgress[activityCountKey]) return;

  questProgress[activityCountKey] += usersCount;
  await questCompletedTwitterUnlimitedTasksModel.update(questProgress);
};

const groupProgressByInvestor = (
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
        questProgressId: aQuestProgress.id,
        loyaltyTaskId: aQuestProgress.loyaltyTaskId,
        tweetId: aQuestProgress.tweetId,
      });
      return;
    }

    progressGropedByInvestor.push({
      investorId: aQuestProgress.investorId,
      analyzingData: [
        {
          questProgressId: aQuestProgress.id,
          loyaltyTaskId: aQuestProgress.loyaltyTaskId,
          tweetId: aQuestProgress.tweetId,
        },
      ],
    });
  });

  return progressGropedByInvestor;
};
