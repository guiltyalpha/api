import { logger } from './../../../../shared/logger';
import { QuestCompletedTwitterUnlimitedTasks } from '../../../../db/entity';
import { checkedTwitterUsersStatsHistoryModel } from '../../../../db/models/checkedTwitterUsersStatsHistoryModel';
import { questCompletedTwitterUnlimitedTasksModel } from '../../../../db/models/questCompletedTwitterUnlimitedTasksModel';
import { questProgressModel } from '../../../../db/models/questProgressModel';

const log = logger(__filename);

export const isTimeForPurge = () => {
  const NOW = new Date();
  const hoursNow = NOW.getHours();
  const minNow = NOW.getMinutes();
  return [12, 0].includes(hoursNow) && minNow === 0;
};

export const purgeAdditionalProgramStatsUsers = async (
  questCompletedTwitterUnlimitedTasks: QuestCompletedTwitterUnlimitedTasks[],
) => {
  await Promise.all(
    questCompletedTwitterUnlimitedTasks.map(async (aCompletedTwitterQuestTask) => {
      if (!aCompletedTwitterQuestTask.unlimitedEarnedPoints) return;

      const pointsDifferent = Number(
        (aCompletedTwitterQuestTask.unlimitedEarnedPoints - aCompletedTwitterQuestTask.loyaltyTask.points).toFixed(3),
      );

      aCompletedTwitterQuestTask.unlimitedEarnedPoints = aCompletedTwitterQuestTask.loyaltyTask.points;
      aCompletedTwitterQuestTask.unlimitedLikesCount = 0;
      aCompletedTwitterQuestTask.unlimitedReTweetsCount = 0;

      log.info(
        `purge progressId: ${aCompletedTwitterQuestTask.questProgressId} tweetId: ${aCompletedTwitterQuestTask.tweetId}`,
      );
      await questCompletedTwitterUnlimitedTasksModel.update(aCompletedTwitterQuestTask);

      await checkedTwitterUsersStatsHistoryModel.purgeByQuestCompletedUnlimitedTasksId(aCompletedTwitterQuestTask.id);

      const questProgress = await questProgressModel.getByQuestProgressId(aCompletedTwitterQuestTask.questProgressId);
      if (!questProgress) return;

      questProgress.earnedPoints = Number((questProgress.earnedPoints - pointsDifferent).toFixed(3));
      await questProgressModel.update(questProgress);
    }),
  );
};
