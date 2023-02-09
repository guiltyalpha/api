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
        let record = await this.getByQuestCompletedTasksIdAndRecordTwitterIdAndType(
          aTwitterStatRecord.questCompletedTwitterUnlimitedTasksId,
          aTwitterStatRecord.checkedTwitterUsers.id,
          aTwitterStatRecord.type,
        );
        if (!record) record = getRepository(CheckedTwitterUsersStatsHistory).create(aTwitterStatRecord);
        record.points = aTwitterStatRecord.points;
        await getRepository(CheckedTwitterUsersStatsHistory).save(record);
      }),
    );
  }

  getByQuestCompletedTasksIdAndRecordTwitterIdAndType(
    questCompletedTwitterUnlimitedTasksId: number,
    checkedTwitterUsersId: number,
    type: TweetStatsTypeEnum,
  ) {
    return getRepository(CheckedTwitterUsersStatsHistory).findOne({
      where: {
        checkedTwitterUsersId,
        questCompletedTwitterUnlimitedTasksId,
        type,
      },
    });
  }

  async purgeByQuestCompletedUnlimitedTasksId(questCompletedTwitterUnlimitedTasksId: number) {
    const records = await getRepository(CheckedTwitterUsersStatsHistory).find({
      where: {
        questCompletedTwitterUnlimitedTasksId,
      },
    });

    await getRepository(CheckedTwitterUsersStatsHistory).remove(records);
  }
}

export const checkedTwitterUsersStatsHistoryModel = new CheckedTwitterUsersStatsHistoryModel();
