import { getRepository } from 'typeorm';

import { TweetStatsTypeEnum } from '../../shared/types/interfaces';
import { CheckedTwitterUsers, CheckedTwitterUsersStatsHistory } from '../entity';

interface CreateCheckedTwitterUsersStatsHistory {
  type: TweetStatsTypeEnum;
  points: number;
  checkedTwitterUsers: CheckedTwitterUsers;
  questCompletedTwitterUnlimitedTasksId: number;
}

class CheckedTwitterUsersStatsHistoryModel {
  async create(createTwitterStatsHistoryList: CreateCheckedTwitterUsersStatsHistory[]) {
    await Promise.all(
      createTwitterStatsHistoryList.map(async (aTwitterStatRecord) => {
        let record = await this.getByQuestCompletedTwitterUnlimitedTasksIdAndCheckedTwitterUserId(
          aTwitterStatRecord.questCompletedTwitterUnlimitedTasksId,
          aTwitterStatRecord.checkedTwitterUsers.id,
        );
        if (!record) record = getRepository(CheckedTwitterUsersStatsHistory).create(aTwitterStatRecord);
        record.points = aTwitterStatRecord.points;
        await getRepository(CheckedTwitterUsersStatsHistory).save(record);
      }),
    );
  }

  getByQuestCompletedTwitterUnlimitedTasksIdAndCheckedTwitterUserId(
    questCompletedTwitterUnlimitedTasksId: number,
    checkedTwitterUsersId: number,
  ) {
    return getRepository(CheckedTwitterUsersStatsHistory).findOne({
      where: {
        checkedTwitterUsersId,
        questCompletedTwitterUnlimitedTasksId,
      },
    });
  }
}

export const checkedTwitterUsersStatsHistoryModel = new CheckedTwitterUsersStatsHistoryModel();
