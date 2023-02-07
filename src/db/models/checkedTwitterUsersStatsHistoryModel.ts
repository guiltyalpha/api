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
  create(createTwitterStatsHistoryList: CreateCheckedTwitterUsersStatsHistory[]) {
    const checkedTwitterUsersStatsHistoryList = createTwitterStatsHistoryList.map((aCreatingData) =>
      getRepository(CheckedTwitterUsersStatsHistory).create(aCreatingData),
    );
    return getRepository(CheckedTwitterUsersStatsHistory).save(checkedTwitterUsersStatsHistoryList);
  }
}

export const checkedTwitterUsersStatsHistoryModel = new CheckedTwitterUsersStatsHistoryModel();
