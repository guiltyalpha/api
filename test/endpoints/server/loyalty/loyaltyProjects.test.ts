import 'jest';
import request from 'supertest';
import { Connection, In } from 'typeorm';
import { Investor, LoyaltyProject, LoyaltyProjectProgress, LoyaltyTask } from '../../../../src/db/entity';

import { server } from '../../../../src/server/app';
import { LoyaltyTaskType } from '../../../../src/shared/types/interfaces/loyalty';
import { getAuthToken, testWallet } from '../../../assets/authToken';
import { AssetLoyaltyProjectType, createLoyaltyProject, frontendLoyaltyTask } from '../../../assets/loyaltyProject';
import { AssetLoyaltyTaskStatus, createAssetLoyaltyTask, doneAssetLoyaltyTask } from '../../../assets/loyaltyTask';

import { dbConnection, TestDb } from '../../../testDb';
import { admin } from '../../../../src/admin/app';
import { generateToken } from '../../../../src/shared/services/generateToken';
import { loginCredentials } from '../../../assets/login';
import { constants } from '../../../../src/admin/config/constants';
import { saveLocalization } from '../../../../src/admin/services/localization';
import { plainToClass } from 'class-transformer';
import { CreateLocalizationDto } from '../../../../src/admin/types/dto/LozalizationDto';

jest.setTimeout(100000);

const sumPoints = (tasks: LoyaltyTask[]) => tasks.reduce((prevValue, aTask) => prevValue + aTask.points, 0);

describe('test server loyalty projects endpoint', () => {
  let connection: Connection;
  let bearer;
  let adminBearer;
  let db: TestDb;

  beforeAll(async () => {
    bearer = getAuthToken();
    adminBearer = generateToken(loginCredentials.correct.login, loginCredentials.correct.password, constants.AUTH_ENV);
    connection = await dbConnection();
    db = new TestDb(connection);
  });

  afterAll(async () => {
    await connection.close();
  });

  test('test loyaltyProject with tasks and localization', async () => {
    const activeLoyaltyProject = await db.save<LoyaltyProject>(
      LoyaltyProject,
      createLoyaltyProject(AssetLoyaltyProjectType.Active),
    );
    const localization = plainToClass(CreateLocalizationDto, {
      objId: activeLoyaltyProject.localizationId,
      fieldType: 'projectDescription',
      body: activeLoyaltyProject.projectDescription,
    });
    await saveLocalization(localization, ['de', 'ru']);
    const res = await request(admin)
      .post(`/admin/loyalty-project/${activeLoyaltyProject.id}/loyalty-task`)
      .set('Authorization', 'bearer ' + adminBearer)
      .send(createAssetLoyaltyTask(LoyaltyTaskType.Fulfilled, AssetLoyaltyTaskStatus.Active))
      .then(async () => {
        return request(server)
          .get(`/api/loyalty-project/${activeLoyaltyProject.linkTitle}`)
          .set('Authorization', 'bearer ' + bearer)
          .set('Language', 'ru');
      });
    expect(res.statusCode).toBe(200);
    expect(res.body.loyaltyTasks[0].body.description).toEqual('Описание теста Выполнено задание на лояльность');
    //const respondedActiveLoyaltyProject = res.body.all.find((aProject) => aProject.id === 48);
  });

  test('test loyaltyProject without tasks', async () => {
    const activeLoyaltyProject = await db.save<LoyaltyProject>(
      LoyaltyProject,
      createLoyaltyProject(AssetLoyaltyProjectType.Active),
    );
    const expiredLoyaltyProject = await db.save<LoyaltyProject>(
      LoyaltyProject,
      createLoyaltyProject(AssetLoyaltyProjectType.Expired),
    );

    const res = await request(server)
      .get(`/api/loyalty-projects`)
      .set('Authorization', 'bearer ' + bearer);

    expect(res.statusCode).toBe(200);

    const respondedActiveLoyaltyProject = res.body.find((aProject) => aProject.id === activeLoyaltyProject.id);
    const respondedExpiredLoyaltyProject = res.body.find((aProject) => aProject.id === expiredLoyaltyProject.id);

    expect(respondedActiveLoyaltyProject).toEqual(expect.objectContaining(frontendLoyaltyTask(activeLoyaltyProject)));
    expect(respondedExpiredLoyaltyProject).toEqual(expect.objectContaining(frontendLoyaltyTask(expiredLoyaltyProject)));

    await db.deleteByIds(LoyaltyProject, [activeLoyaltyProject.id, expiredLoyaltyProject.id]);
  });

  test('test loyaltyProject with Active and expired tasks', async () => {
    const activeLoyaltyProject = await db.save<LoyaltyProject>(
      LoyaltyProject,
      createLoyaltyProject(AssetLoyaltyProjectType.Active),
    );

    const fulfilledAvailableTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.Fulfilled, AssetLoyaltyTaskStatus.Active, activeLoyaltyProject.id),
    );

    const visitLinkAvailableTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.VisitLink, AssetLoyaltyTaskStatus.Active, activeLoyaltyProject.id),
    );

    const referralLinkAvailableTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.ReferralLink, AssetLoyaltyTaskStatus.Active, activeLoyaltyProject.id),
    );

    const suggestionAvailableTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.Suggestion, AssetLoyaltyTaskStatus.Active, activeLoyaltyProject.id),
    );

    const followTwitterAvailableTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.FollowTwitter, AssetLoyaltyTaskStatus.Active, activeLoyaltyProject.id),
    );

    const mentionTwitterAvailableTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.MentionTwitter, AssetLoyaltyTaskStatus.Active, activeLoyaltyProject.id),
    );

    const reTweetTwitterAvailableTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.ReTweetTwitter, AssetLoyaltyTaskStatus.Active, activeLoyaltyProject.id),
    );

    const joinDiscordAvailableTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.JoinDiscord, AssetLoyaltyTaskStatus.Active, activeLoyaltyProject.id),
    );

    const roleDiscordAvailableTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.RoleDiscord, AssetLoyaltyTaskStatus.Active, activeLoyaltyProject.id),
    );

    const fulfilledExpiredTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.Fulfilled, AssetLoyaltyTaskStatus.Expired, activeLoyaltyProject.id),
    );

    const res = await request(server)
      .get(`/api/loyalty-projects`)
      .set('Authorization', 'bearer ' + bearer);

    expect(res.statusCode).toBe(200);

    const respondedActiveLoyaltyProject = res.body.all.find((aProject) => aProject.id === activeLoyaltyProject.id);
    expect(res.body.all.find((i) => i.id === 48)).toEqual('');
    expect(respondedActiveLoyaltyProject).toEqual(
      expect.objectContaining(
        frontendLoyaltyTask(
          activeLoyaltyProject,
          {
            total: 10,
            done: 0,
          },
          {
            total: sumPoints([
              fulfilledAvailableTask,
              visitLinkAvailableTask,
              referralLinkAvailableTask,
              suggestionAvailableTask,
              followTwitterAvailableTask,
              mentionTwitterAvailableTask,
              reTweetTwitterAvailableTask,
              joinDiscordAvailableTask,
              roleDiscordAvailableTask,
              fulfilledExpiredTask,
            ]),
            available: sumPoints([
              fulfilledAvailableTask,
              visitLinkAvailableTask,
              referralLinkAvailableTask,
              suggestionAvailableTask,
              followTwitterAvailableTask,
              mentionTwitterAvailableTask,
              reTweetTwitterAvailableTask,
              joinDiscordAvailableTask,
              roleDiscordAvailableTask,
            ]),
            earned: 0,
          },
          ['Quest', 'Social interaction', 'Suggestions', 'Refer friend', 'Visit site'],
        ),
      ),
    );

    await db.deleteByIds(LoyaltyProject, [activeLoyaltyProject.id]);
  });

  test('test loyaltyProject with Active and InFuture tasks', async () => {
    const activeLoyaltyProject = await db.save<LoyaltyProject>(
      LoyaltyProject,
      createLoyaltyProject(AssetLoyaltyProjectType.Active),
    );

    const fulfilledAvailableTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.Fulfilled, AssetLoyaltyTaskStatus.Active, activeLoyaltyProject.id),
    );

    // fulfilled InFuture Task
    await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.Fulfilled, AssetLoyaltyTaskStatus.InFuture, activeLoyaltyProject.id),
    );

    const res = await request(server)
      .get(`/api/loyalty-projects`)
      .set('Authorization', 'bearer ' + bearer);

    expect(res.statusCode).toBe(200);

    const respondedActiveLoyaltyProject = res.body.all.find((aProject) => aProject.id === activeLoyaltyProject.id);

    expect(respondedActiveLoyaltyProject).toEqual(
      expect.objectContaining(
        frontendLoyaltyTask(
          activeLoyaltyProject,
          {
            total: 1,
            done: 0,
          },
          {
            total: fulfilledAvailableTask.points,
            available: fulfilledAvailableTask.points,
            earned: 0,
          },
          ['Quest'],
        ),
      ),
    );

    await db.deleteByIds(LoyaltyProject, [activeLoyaltyProject.id]);
  });

  test('test loyaltyProject with Active and Done tasks', async () => {
    const activeLoyaltyProject = await db.save<LoyaltyProject>(
      LoyaltyProject,
      createLoyaltyProject(AssetLoyaltyProjectType.Active),
    );

    const fulfilledAvailableTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.Fulfilled, AssetLoyaltyTaskStatus.Active, activeLoyaltyProject.id),
    );

    const visitLinkAvailableTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.VisitLink, AssetLoyaltyTaskStatus.Active, activeLoyaltyProject.id),
    );

    const referralLinkAvailableTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.ReferralLink, AssetLoyaltyTaskStatus.Active, activeLoyaltyProject.id),
    );

    const suggestionAvailableTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.Suggestion, AssetLoyaltyTaskStatus.Active, activeLoyaltyProject.id),
    );

    const followTwitterAvailableTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.FollowTwitter, AssetLoyaltyTaskStatus.Active, activeLoyaltyProject.id),
    );

    const mentionTwitterAvailableTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.MentionTwitter, AssetLoyaltyTaskStatus.Active, activeLoyaltyProject.id),
    );

    const reTweetTwitterAvailableTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.ReTweetTwitter, AssetLoyaltyTaskStatus.Active, activeLoyaltyProject.id),
    );

    const joinDiscordAvailableTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.JoinDiscord, AssetLoyaltyTaskStatus.Active, activeLoyaltyProject.id),
    );

    const roleDiscordAvailableTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.RoleDiscord, AssetLoyaltyTaskStatus.Active, activeLoyaltyProject.id),
    );

    const investor = await db.save<Investor>(Investor, {
      wallet: testWallet,
    });

    const earnedPoints = sumPoints([
      fulfilledAvailableTask,
      visitLinkAvailableTask,
      referralLinkAvailableTask,
      suggestionAvailableTask,
      followTwitterAvailableTask,
      mentionTwitterAvailableTask,
      reTweetTwitterAvailableTask,
      joinDiscordAvailableTask,
      roleDiscordAvailableTask,
    ]);

    await db.save<LoyaltyProjectProgress>(LoyaltyProjectProgress, {
      earnedPoints,
      loyaltyProjectId: activeLoyaltyProject.id,
      investorId: investor.id,
      completedLoyaltyTasks: [
        doneAssetLoyaltyTask(fulfilledAvailableTask),
        doneAssetLoyaltyTask(visitLinkAvailableTask),
        doneAssetLoyaltyTask(referralLinkAvailableTask),
        doneAssetLoyaltyTask(suggestionAvailableTask),
        doneAssetLoyaltyTask(followTwitterAvailableTask),
        doneAssetLoyaltyTask(mentionTwitterAvailableTask),
        doneAssetLoyaltyTask(reTweetTwitterAvailableTask),
        doneAssetLoyaltyTask(joinDiscordAvailableTask),
        doneAssetLoyaltyTask(roleDiscordAvailableTask),
      ],
    });

    const res = await request(server)
      .get(`/api/loyalty-projects`)
      .set('Authorization', 'bearer ' + bearer);

    expect(res.statusCode).toBe(200);
    expect(res.body.participated.length).toBe(1);

    const respondedActiveLoyaltyProject = res.body.participated.find(
      (aProject) => aProject.id === activeLoyaltyProject.id,
    );

    expect(respondedActiveLoyaltyProject).toEqual(
      expect.objectContaining(
        frontendLoyaltyTask(
          activeLoyaltyProject,
          {
            total: 9,
            done: 9,
          },
          {
            total: sumPoints([
              fulfilledAvailableTask,
              visitLinkAvailableTask,
              referralLinkAvailableTask,
              suggestionAvailableTask,
              followTwitterAvailableTask,
              mentionTwitterAvailableTask,
              reTweetTwitterAvailableTask,
              joinDiscordAvailableTask,
              roleDiscordAvailableTask,
            ]),
            available: earnedPoints,
            earned: earnedPoints,
          },
          ['Social interaction', 'Suggestions', 'Refer friend', 'Visit site', 'Quest'],
        ),
      ),
    );

    await db.deleteById(Investor, investor.id);

    await db.deleteByIds(LoyaltyProject, [activeLoyaltyProject.id]);
  }, 1000000);
});
