import { Connection } from 'typeorm';
import { dbConnection, TestDb } from '../testDb';
import {
  CheckedTwitterUsers,
  CheckedTwitterUsersStatsHistory,
  User,
  QuestProject,
  QuestTask,
  QuestCompletedTasks,
  QuestCompletedTwitterUnlimitedTasks,
  QuestProgress,
  ReferralInfo,
} from '../../src/db/entity';
import { createUser } from '../helpers/createUser';
import { investors } from '../assets/referral/inverstorsReferral';
import { AssetLoyaltyProjectType, createLoyaltyProject } from '../assets/loyaltyProject';
import { AssetLoyaltyTaskStatus, createAssetLoyaltyTask } from '../assets/loyaltyTask';
import { LoyaltyTaskType } from '../../src/shared/types/interfaces/loyalty';
import { questProgressModel } from '../../src/db/models';
import { questCompletedTwitterUnlimitedTasksModel } from '../../src/db/models/questCompletedTwitterUnlimitedTasksModel';
import { purgeChangeProgramStatsUsers } from '../../src/admin/services/loyalty/updateProgress/purge';

describe('test index project progresses updating', () => {
  let connection: Connection;
  let db: TestDb;

  beforeAll(async () => {
    connection = await dbConnection();
    db = new TestDb(connection);

    // delete all records
    const referralInfoIds: number[] = await db.findAllIds(ReferralInfo);
    const investorIds: number[] = await db.findAllIds(User);
    const checkedTwitterUsersIds: number[] = await db.findAllIds(CheckedTwitterUsers);
    const checkedTwitterUsersStatsHistoryIds: number[] = await db.findAllIds(CheckedTwitterUsersStatsHistory);
    const questProgressIds: number[] = await db.findAllIds(QuestProgress);
    const questCompletedTwitterUnlimitedTasksIds: number[] = await db.findAllIds(QuestCompletedTwitterUnlimitedTasks);
    const loyaltyTaskIds: number[] = await db.findAllIds(QuestTask);
    const loyaltyProjectIds: number[] = await db.findAllIds(QuestProject);
    const questCompletedTasksIds: number[] = await db.findAllIds(QuestCompletedTasks);

    await db.deleteByIds(ReferralInfo, referralInfoIds);
    await db.deleteByIds(User, investorIds);
    await db.deleteByIds(CheckedTwitterUsers, checkedTwitterUsersIds);
    await db.deleteByIds(CheckedTwitterUsersStatsHistory, checkedTwitterUsersStatsHistoryIds);
    await db.deleteByIds(QuestProgress, questProgressIds);
    await db.deleteByIds(QuestCompletedTwitterUnlimitedTasks, questCompletedTwitterUnlimitedTasksIds);
    await db.deleteByIds(QuestTask, loyaltyTaskIds);
    await db.deleteByIds(QuestProject, loyaltyProjectIds);
    await db.deleteByIds(QuestCompletedTasks, questCompletedTasksIds);
  });

  afterAll(async () => {
    await connection.close();
  });

  test('12 hours purge of unlimited twitter quests score', async () => {
    const investor = await createUser(investors.main);
    const loyaltyProject = await db.save<QuestProject>(
      QuestProject,
      createLoyaltyProject(AssetLoyaltyProjectType.Active),
    );
    const loyaltyTask = await db.save<QuestTask>(
      QuestTask,
      createAssetLoyaltyTask(LoyaltyTaskType.MentionTwitter, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
    );
    const loyaltyTask2 = await db.save<QuestTask>(
      QuestTask,
      createAssetLoyaltyTask(LoyaltyTaskType.OpenQuiz, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
    );

    const loyaltyProject2 = await db.save<QuestProject>(
      QuestProject,
      createLoyaltyProject(AssetLoyaltyProjectType.Active),
    );
    const loyaltyTask3 = await db.save<QuestTask>(
      QuestTask,
      createAssetLoyaltyTask(LoyaltyTaskType.OpenQuiz, AssetLoyaltyTaskStatus.Active, loyaltyProject2.id),
    );
    const loyaltyTask4 = await db.save<QuestTask>(
      QuestTask,
      createAssetLoyaltyTask(LoyaltyTaskType.OpenQuiz, AssetLoyaltyTaskStatus.Active, loyaltyProject2.id),
    );

    const questProgress = await db.save<QuestProgress>(QuestProgress, {
      investorId: investor.investor.id,
      loyaltyProjectId: loyaltyProject.id,
      earnedPoints: 350,
      updatedAt: new Date(),
      createdAt: new Date(),
    });
    const questProgress2 = await db.save<QuestProgress>(QuestProgress, {
      investorId: investor.investor.id,
      loyaltyProjectId: loyaltyProject2.id,
      earnedPoints: 250,
      updatedAt: new Date(),
      createdAt: new Date(),
    });
    const checkedTwitterUser = await db.save<CheckedTwitterUsers>(CheckedTwitterUsers, {
      twitterId: '123',
      score: 0.9,
      createdAt: new Date(),
    });

    await db.save<QuestCompletedTasks>(QuestCompletedTasks, {
      completedAt: '2023-02-02 16:21:55.094',
      questProgressId: questProgress.id,
      loyaltyTaskId: loyaltyTask.id,
    });

    await db.save<QuestCompletedTasks>(QuestCompletedTasks, {
      completedAt: '2023-02-02 16:21:55.094',
      questProgressId: questProgress.id,
      loyaltyTaskId: loyaltyTask2.id,
    });

    await db.save<QuestCompletedTasks>(QuestCompletedTasks, {
      completedAt: '2023-02-02 16:21:55.094',
      questProgressId: questProgress2.id,
      loyaltyTaskId: loyaltyTask3.id,
    });

    await db.save<QuestCompletedTasks>(QuestCompletedTasks, {
      completedAt: '2023-02-02 16:21:55.094',
      questProgressId: questProgress2.id,
      loyaltyTaskId: loyaltyTask4.id,
    });

    const questCompletedTwitterUnlimitedTasks = await db.save<QuestCompletedTwitterUnlimitedTasks>(
      QuestCompletedTwitterUnlimitedTasks,
      {
        tweetId: '123',
        completedAt: new Date(),
        unlimitedEarnedPoints: 200,
        unlimitedQuestProgressId: questProgress.id,
        unlimitedLikesCount: 1,
        unlimitedReTweetsCount: 1,
        unlimitedEndAt: '2023-04-01 00:00:00',
        questProgressId: questProgress.id,
        loyaltyTaskId: loyaltyTask.id,
        investorId: investor.investor.id,
      },
    );
    await db.save<CheckedTwitterUsersStatsHistory>(CheckedTwitterUsersStatsHistory, {
      type: 'likes',
      createdAt: new Date(),
      points: 10,
      checkedTwitterUsersId: checkedTwitterUser.id,
      questCompletedTwitterUnlimitedTasksId: questCompletedTwitterUnlimitedTasks.id,
    });
    const quests = await questProgressModel.getQuestProgressWithCheckingTwitterTasks();
    const testActiveCompletedTwitterQuestsTasks = await questCompletedTwitterUnlimitedTasksModel.getForChecking();
    expect(testActiveCompletedTwitterQuestsTasks).toEqual(quests[0].body.completedTasks);
    await purgeChangeProgramStatsUsers(quests);
    const updatedQuestProgress = await questProgressModel.getByQuestProgressId(questProgress.id);
    expect(updatedQuestProgress).toBeDefined();
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    expect(updatedQuestProgress.earnedPoints).toEqual(300);
  });
});
