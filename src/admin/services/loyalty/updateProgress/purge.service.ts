import { logger } from '../../logger';
import { QuestCompletedTwitterUnlimitedTasks } from '../../../../db/entity';
import { checkedTwitterUsersStatsHistoryModel } from '../../../../db/models/checkedTwitterUsersStatsHistoryModel';
import { questCompletedTwitterUnlimitedTasksModel } from '../../../../db/models/questCompletedTwitterUnlimitedTasksModel';
import { questProgressModel, QuestProgressModel } from '../../../../db/models/v2/questProgress.model';

const log = logger(__filename);

export class PurgeService {
  constructor(private readonly questProgressModel: QuestProgressModel) {}

  isTimeForPurge() {
    const NOW = new Date();
    const hoursNow = NOW.getHours();
    const minNow = NOW.getMinutes();
    return [12, 0].includes(hoursNow) && minNow === 0;
  }

  async purgeAdditionalProgramStatsUsers(questCompletedTwitterUnlimitedTasks: QuestCompletedTwitterUnlimitedTasks[]) {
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

        const questProgress = await this.questProgressModel.getByQuestProgressId(
          aCompletedTwitterQuestTask.questProgressId,
        );
        if (!questProgress) return;

        questProgress.earnedPoints = Number((questProgress.earnedPoints - pointsDifferent).toFixed(3));
        await this.questProgressModel.update(questProgress);
      }),
    );
  }
}

export const purgeService = new PurgeService(questProgressModel);
