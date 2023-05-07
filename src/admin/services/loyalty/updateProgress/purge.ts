import { logger } from '../../logger';
import { QuestCompletedTasks, QuestCompletedTwitterUnlimitedTasks, QuestProgress } from '../../../../db/entity';
import { checkedTwitterUsersStatsHistoryModel } from '../../../../db/models/checkedTwitterUsersStatsHistoryModel';
import { questCompletedTwitterUnlimitedTasksModel } from '../../../../db/models/questCompletedTwitterUnlimitedTasksModel';
import { questProgressModel } from '../../../../db/models/questProgressModel';

const log = logger(__filename);

export const isTimeForPurge = () => {
  // const NOW = new Date();
  // const hoursNow = NOW.getHours();
  // const minNow = NOW.getMinutes();
  // return [0].includes(hoursNow) && minNow === 0;
  return false;
};

export const getSumOfPoints = (questProgress: QuestProgress) => {
  const {
    questCompletedTwitterUnlimitedTasks = [],
    questCompletedFulfilledTasks = [],
    questCompletedTasks = [],
    questCompletedOnChainTasks = [],
  } = questProgress || {};

  const tasks = [
    ...questCompletedTwitterUnlimitedTasks,
    ...questCompletedFulfilledTasks,
    ...questCompletedTasks,
    ...questCompletedOnChainTasks,
  ];

  return tasks.reduce((sum, task) => sum + task.loyaltyTask.points, 0);
};

const updateCompletedTwitterUnlimitedTasks = async (
  aCompletedTwitterQuestTask: QuestCompletedTwitterUnlimitedTasks,
) => {
  aCompletedTwitterQuestTask.unlimitedEarnedPoints = aCompletedTwitterQuestTask.loyaltyTask.points;
  aCompletedTwitterQuestTask.unlimitedLikesCount = 0;
  aCompletedTwitterQuestTask.unlimitedReTweetsCount = 0;

  log.info(
    `purge progressId: ${aCompletedTwitterQuestTask.questProgressId} tweetId: ${aCompletedTwitterQuestTask.tweetId}`,
  );
  await questCompletedTwitterUnlimitedTasksModel.update(aCompletedTwitterQuestTask);

  await checkedTwitterUsersStatsHistoryModel.purgeByQuestCompletedUnlimitedTasksId(aCompletedTwitterQuestTask.id);
};

export const purgeChangeProgramStatsUsers = async (activeCompletedTwitterQuests: QuestProgress[]) => {
  await Promise.all(
    activeCompletedTwitterQuests.map(async (aCompletedTwitterQuest) => {
      if (!aCompletedTwitterQuest.earnedPoints) return;
      if (!aCompletedTwitterQuest.questCompletedTwitterUnlimitedTasks) return;

      aCompletedTwitterQuest.questCompletedTwitterUnlimitedTasks.map(async (aCompletedTwitterQuestTask) => {
        if (!aCompletedTwitterQuestTask.unlimitedEarnedPoints) return;

        await updateCompletedTwitterUnlimitedTasks(aCompletedTwitterQuestTask);
      });
      aCompletedTwitterQuest.earnedPoints = getSumOfPoints(aCompletedTwitterQuest);
      await questProgressModel.update(aCompletedTwitterQuest);
    }),
  );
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
      await updateCompletedTwitterUnlimitedTasks(aCompletedTwitterQuestTask);
      const questProgress = await questProgressModel.getByQuestProgressId(aCompletedTwitterQuestTask.questProgressId);
      if (!questProgress) return;

      questProgress.earnedPoints = Number((questProgress.earnedPoints - pointsDifferent).toFixed(3));
      await questProgressModel.update(questProgress);
    }),
  );
};
