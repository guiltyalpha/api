import 'jest';
import request from 'supertest';
import { Connection } from 'typeorm';

import { admin } from '../../../../src/admin/app';
import { constants } from '../../../../src/admin/config/constants';
import { generateToken } from '../../../../src/shared/services/generateToken';
import { loginCredentials } from '../../../assets/login';
import { AssetLoyaltyProjectType, createLoyaltyProject } from '../../../assets/loyaltyProject';
import { dbConnection, TestDb } from '../../../testDb';
import { AssetLoyaltyTaskStatus, createAssetLoyaltyTask, updateAssetLoyaltyTask } from '../../../assets/loyaltyTask';
import { LoyaltyProject, LoyaltyTask } from '../../../../src/db/entity';
import { LoyaltyTaskType } from '../../../../src/shared/types/interfaces/loyalty';

jest.setTimeout(100000);
describe('test admin loyalty project endpoints', () => {
  let connection: Connection;
  let bearer;
  let db: TestDb;
  let loyaltyProject: LoyaltyProject;

  beforeAll(async () => {
    bearer = generateToken(loginCredentials.correct.login, loginCredentials.correct.password, constants.AUTH_ENV);
    connection = await dbConnection();
    db = new TestDb(connection);

    loyaltyProject = await db.save<LoyaltyProject>(
      LoyaltyProject,
      createLoyaltyProject(AssetLoyaltyProjectType.Active),
    );
  });

  afterAll(async () => {
    await connection.close();
  });

  test('create Fulfilled LoyaltyTask', async () => {
    const res = await request(admin)
      .post(`/admin/loyalty-project/${loyaltyProject.id}/loyalty-task`)
      .set('Authorization', 'bearer ' + bearer)
      .send(createAssetLoyaltyTask(LoyaltyTaskType.Fulfilled, AssetLoyaltyTaskStatus.Active));
    console.log(res.body);
    expect(res.statusCode).toBe(200);
    console.log(res.body);
    const loyaltyTask = await db.findOneById<LoyaltyTask>(LoyaltyTask, res.body.id);
    expect(loyaltyTask).toEqual(
      expect.objectContaining(
        createAssetLoyaltyTask(LoyaltyTaskType.Fulfilled, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
      ),
    );
    //await db.deleteById(LoyaltyTask, loyaltyTask.id);
  });

  test('update Fulfilled to VisitLink LoyaltyTask', async () => {
    const savedLoyaltyTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.Fulfilled, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
    );

    const res = await request(admin)
      .put(`/admin/loyalty-project/${loyaltyProject.id}/loyalty-task/${savedLoyaltyTask.id}`)
      .set('Authorization', 'bearer ' + bearer)
      .send(updateAssetLoyaltyTask(LoyaltyTaskType.VisitLink, AssetLoyaltyTaskStatus.Active));
    expect(res.statusCode).toBe(200);

    const updatedLoyaltyTask = await db.findOneById<LoyaltyTask>(LoyaltyTask, savedLoyaltyTask.id);
    expect(updatedLoyaltyTask).toEqual(
      expect.objectContaining(
        updateAssetLoyaltyTask(LoyaltyTaskType.VisitLink, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
      ),
    );
    await db.deleteById(LoyaltyTask, savedLoyaltyTask.id);
  });

  test('get Fulfilled LoyaltyTask by Id', async () => {
    const savedLoyaltyTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.Fulfilled, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
    );
    const res = await request(admin)
      .get(`/admin/loyalty-project/48/loyalty-task/27`)
      .set('Authorization', 'bearer ' + bearer);

    expect(res.body).toEqual('');
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(
      expect.objectContaining(createAssetLoyaltyTask(LoyaltyTaskType.Fulfilled, AssetLoyaltyTaskStatus.Active)),
    );
    await db.deleteById(LoyaltyTask, savedLoyaltyTask.id);
  });

  test('delete Fulfilled LoyaltyTask by Id', async () => {
    const savedLoyaltyTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.Fulfilled, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
    );
    const res = await request(admin)
      .delete(`/admin/loyalty-project/${loyaltyProject.id}/loyalty-task/${savedLoyaltyTask.id}`)
      .set('Authorization', 'bearer ' + bearer);

    expect(res.statusCode).toBe(200);

    const loyaltyTask = await db.findOneById<LoyaltyTask>(LoyaltyTask, savedLoyaltyTask.id);

    expect(loyaltyTask).toBe(undefined);
  });

  test('create VisitLink LoyaltyTask', async () => {
    const res = await request(admin)
      .post(`/admin/loyalty-project/${loyaltyProject.id}/loyalty-task`)
      .set('Authorization', 'bearer ' + bearer)
      .send(createAssetLoyaltyTask(LoyaltyTaskType.VisitLink, AssetLoyaltyTaskStatus.Active));
    expect(res.statusCode).toBe(200);

    const loyaltyTask = await db.findOneById<LoyaltyTask>(LoyaltyTask, res.body.id);
    expect(loyaltyTask).toEqual(
      expect.objectContaining(
        createAssetLoyaltyTask(LoyaltyTaskType.VisitLink, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
      ),
    );
    await db.deleteById(LoyaltyTask, loyaltyTask.id);
  });

  test('update VisitLink to ReferralLink LoyaltyTask', async () => {
    const savedLoyaltyTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.VisitLink, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
    );

    const res = await request(admin)
      .put(`/admin/loyalty-project/${loyaltyProject.id}/loyalty-task/${savedLoyaltyTask.id}`)
      .set('Authorization', 'bearer ' + bearer)
      .send(updateAssetLoyaltyTask(LoyaltyTaskType.ReferralLink, AssetLoyaltyTaskStatus.Active));
    expect(res.statusCode).toBe(200);

    const updatedLoyaltyTask = await db.findOneById<LoyaltyTask>(LoyaltyTask, savedLoyaltyTask.id);
    expect(updatedLoyaltyTask).toEqual(
      expect.objectContaining(
        updateAssetLoyaltyTask(LoyaltyTaskType.ReferralLink, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
      ),
    );
    await db.deleteById(LoyaltyTask, savedLoyaltyTask.id);
  });

  test('get VisitLink LoyaltyTask by Id', async () => {
    const savedLoyaltyTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.VisitLink, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
    );
    const res = await request(admin)
      .get(`/admin/loyalty-project/${loyaltyProject.id}/loyalty-task/${savedLoyaltyTask.id}`)
      .set('Authorization', 'bearer ' + bearer);

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(
      expect.objectContaining(createAssetLoyaltyTask(LoyaltyTaskType.VisitLink, AssetLoyaltyTaskStatus.Active)),
    );
    await db.deleteById(LoyaltyTask, savedLoyaltyTask.id);
  });

  test('delete VisitLink LoyaltyTask by Id', async () => {
    const savedLoyaltyTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.VisitLink, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
    );
    const res = await request(admin)
      .delete(`/admin/loyalty-project/${loyaltyProject.id}/loyalty-task/${savedLoyaltyTask.id}`)
      .set('Authorization', 'bearer ' + bearer);

    expect(res.statusCode).toBe(200);

    const loyaltyTask = await db.findOneById<LoyaltyTask>(LoyaltyTask, savedLoyaltyTask.id);

    expect(loyaltyTask).toBe(undefined);
  });

  test('create ReferralLink LoyaltyTask', async () => {
    const res = await request(admin)
      .post(`/admin/loyalty-project/${loyaltyProject.id}/loyalty-task`)
      .set('Authorization', 'bearer ' + bearer)
      .send(createAssetLoyaltyTask(LoyaltyTaskType.ReferralLink, AssetLoyaltyTaskStatus.Active));
    expect(res.statusCode).toBe(200);

    const loyaltyTask = await db.findOneById<LoyaltyTask>(LoyaltyTask, res.body.id);
    expect(loyaltyTask).toEqual(
      expect.objectContaining(
        createAssetLoyaltyTask(LoyaltyTaskType.ReferralLink, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
      ),
    );
    await db.deleteById(LoyaltyTask, loyaltyTask.id);
  });

  test('update ReferralLink to FollowTwitter LoyaltyTask', async () => {
    const savedLoyaltyTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.ReferralLink, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
    );

    const res = await request(admin)
      .put(`/admin/loyalty-project/${loyaltyProject.id}/loyalty-task/${savedLoyaltyTask.id}`)
      .set('Authorization', 'bearer ' + bearer)
      .send(updateAssetLoyaltyTask(LoyaltyTaskType.FollowTwitter, AssetLoyaltyTaskStatus.Active));
    expect(res.statusCode).toBe(200);

    const updatedLoyaltyTask = await db.findOneById<LoyaltyTask>(LoyaltyTask, savedLoyaltyTask.id);
    expect(updatedLoyaltyTask).toEqual(
      expect.objectContaining(
        updateAssetLoyaltyTask(LoyaltyTaskType.FollowTwitter, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
      ),
    );
    await db.deleteById(LoyaltyTask, savedLoyaltyTask.id);
  });

  test('get ReferralLink LoyaltyTask by Id', async () => {
    const savedLoyaltyTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.ReferralLink, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
    );
    const res = await request(admin)
      .get(`/admin/loyalty-project/${loyaltyProject.id}/loyalty-task/${savedLoyaltyTask.id}`)
      .set('Authorization', 'bearer ' + bearer);

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(
      expect.objectContaining(createAssetLoyaltyTask(LoyaltyTaskType.ReferralLink, AssetLoyaltyTaskStatus.Active)),
    );
    await db.deleteById(LoyaltyTask, savedLoyaltyTask.id);
  });

  test('delete ReferralLink LoyaltyTask by Id', async () => {
    const savedLoyaltyTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.ReferralLink, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
    );
    const res = await request(admin)
      .delete(`/admin/loyalty-project/${loyaltyProject.id}/loyalty-task/${savedLoyaltyTask.id}`)
      .set('Authorization', 'bearer ' + bearer);

    expect(res.statusCode).toBe(200);

    const loyaltyTask = await db.findOneById<LoyaltyTask>(LoyaltyTask, savedLoyaltyTask.id);

    expect(loyaltyTask).toBe(undefined);
  });

  test('create FollowTwitter LoyaltyTask', async () => {
    const res = await request(admin)
      .post(`/admin/loyalty-project/${loyaltyProject.id}/loyalty-task`)
      .set('Authorization', 'bearer ' + bearer)
      .send(createAssetLoyaltyTask(LoyaltyTaskType.FollowTwitter, AssetLoyaltyTaskStatus.Active));
    expect(res.statusCode).toBe(200);

    const loyaltyTask = await db.findOneById<LoyaltyTask>(LoyaltyTask, res.body.id);
    expect(loyaltyTask).toEqual(
      expect.objectContaining(
        createAssetLoyaltyTask(LoyaltyTaskType.FollowTwitter, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
      ),
    );
    await db.deleteById(LoyaltyTask, loyaltyTask.id);
  });

  test('update FollowTwitter to MentionTwitter LoyaltyTask', async () => {
    const savedLoyaltyTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.FollowTwitter, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
    );

    const res = await request(admin)
      .put(`/admin/loyalty-project/${loyaltyProject.id}/loyalty-task/${savedLoyaltyTask.id}`)
      .set('Authorization', 'bearer ' + bearer)
      .send(updateAssetLoyaltyTask(LoyaltyTaskType.MentionTwitter, AssetLoyaltyTaskStatus.Active));
    expect(res.statusCode).toBe(200);

    const updatedLoyaltyTask = await db.findOneById<LoyaltyTask>(LoyaltyTask, savedLoyaltyTask.id);
    expect(updatedLoyaltyTask).toEqual(
      expect.objectContaining(
        updateAssetLoyaltyTask(LoyaltyTaskType.MentionTwitter, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
      ),
    );
    await db.deleteById(LoyaltyTask, savedLoyaltyTask.id);
  });

  test('get FollowTwitter LoyaltyTask by Id', async () => {
    const savedLoyaltyTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.FollowTwitter, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
    );
    const res = await request(admin)
      .get(`/admin/loyalty-project/${loyaltyProject.id}/loyalty-task/${savedLoyaltyTask.id}`)
      .set('Authorization', 'bearer ' + bearer);

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(
      expect.objectContaining(createAssetLoyaltyTask(LoyaltyTaskType.FollowTwitter, AssetLoyaltyTaskStatus.Active)),
    );
    await db.deleteById(LoyaltyTask, savedLoyaltyTask.id);
  });

  test('delete FollowTwitter LoyaltyTask by Id', async () => {
    const savedLoyaltyTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.FollowTwitter, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
    );
    const res = await request(admin)
      .delete(`/admin/loyalty-project/${loyaltyProject.id}/loyalty-task/${savedLoyaltyTask.id}`)
      .set('Authorization', 'bearer ' + bearer);

    expect(res.statusCode).toBe(200);

    const loyaltyTask = await db.findOneById<LoyaltyTask>(LoyaltyTask, savedLoyaltyTask.id);

    expect(loyaltyTask).toBe(undefined);
  });

  test('create MentionTwitter LoyaltyTask', async () => {
    const res = await request(admin)
      .post(`/admin/loyalty-project/${loyaltyProject.id}/loyalty-task`)
      .set('Authorization', 'bearer ' + bearer)
      .send(createAssetLoyaltyTask(LoyaltyTaskType.MentionTwitter, AssetLoyaltyTaskStatus.Active));
    expect(res.statusCode).toBe(200);

    const loyaltyTask = await db.findOneById<LoyaltyTask>(LoyaltyTask, res.body.id);
    expect(loyaltyTask).toEqual(
      expect.objectContaining(
        createAssetLoyaltyTask(LoyaltyTaskType.MentionTwitter, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
      ),
    );
    await db.deleteById(LoyaltyTask, loyaltyTask.id);
  });

  test('update MentionTwitter to TweetTwitter LoyaltyTask', async () => {
    const savedLoyaltyTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.MentionTwitter, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
    );

    const res = await request(admin)
      .put(`/admin/loyalty-project/${loyaltyProject.id}/loyalty-task/${savedLoyaltyTask.id}`)
      .set('Authorization', 'bearer ' + bearer)
      .send(updateAssetLoyaltyTask(LoyaltyTaskType.TweetTwitter, AssetLoyaltyTaskStatus.Active));
    expect(res.statusCode).toBe(200);

    const updatedLoyaltyTask = await db.findOneById<LoyaltyTask>(LoyaltyTask, savedLoyaltyTask.id);
    expect(updatedLoyaltyTask).toEqual(
      expect.objectContaining(
        updateAssetLoyaltyTask(LoyaltyTaskType.TweetTwitter, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
      ),
    );
    await db.deleteById(LoyaltyTask, savedLoyaltyTask.id);
  });

  test('get MentionTwitter LoyaltyTask by Id', async () => {
    const savedLoyaltyTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.MentionTwitter, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
    );
    const res = await request(admin)
      .get(`/admin/loyalty-project/${loyaltyProject.id}/loyalty-task/${savedLoyaltyTask.id}`)
      .set('Authorization', 'bearer ' + bearer);

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(
      expect.objectContaining(createAssetLoyaltyTask(LoyaltyTaskType.MentionTwitter, AssetLoyaltyTaskStatus.Active)),
    );
    await db.deleteById(LoyaltyTask, savedLoyaltyTask.id);
  });

  test('delete MentionTwitter LoyaltyTask by Id', async () => {
    const savedLoyaltyTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.MentionTwitter, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
    );
    const res = await request(admin)
      .delete(`/admin/loyalty-project/${loyaltyProject.id}/loyalty-task/${savedLoyaltyTask.id}`)
      .set('Authorization', 'bearer ' + bearer);

    expect(res.statusCode).toBe(200);

    const loyaltyTask = await db.findOneById<LoyaltyTask>(LoyaltyTask, savedLoyaltyTask.id);

    expect(loyaltyTask).toBe(undefined);
  });

  test('create TweetTwitter LoyaltyTask', async () => {
    const res = await request(admin)
      .post(`/admin/loyalty-project/${loyaltyProject.id}/loyalty-task`)
      .set('Authorization', 'bearer ' + bearer)
      .send(createAssetLoyaltyTask(LoyaltyTaskType.TweetTwitter, AssetLoyaltyTaskStatus.Active));
    expect(res.statusCode).toBe(200);

    const loyaltyTask = await db.findOneById<LoyaltyTask>(LoyaltyTask, res.body.id);
    expect(loyaltyTask).toEqual(
      expect.objectContaining(
        createAssetLoyaltyTask(LoyaltyTaskType.TweetTwitter, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
      ),
    );
    await db.deleteById(LoyaltyTask, loyaltyTask.id);
  });

  test('update TweetTwitter to ReTweetTwitter LoyaltyTask', async () => {
    const savedLoyaltyTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.TweetTwitter, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
    );

    const res = await request(admin)
      .put(`/admin/loyalty-project/${loyaltyProject.id}/loyalty-task/${savedLoyaltyTask.id}`)
      .set('Authorization', 'bearer ' + bearer)
      .send(updateAssetLoyaltyTask(LoyaltyTaskType.ReTweetTwitter, AssetLoyaltyTaskStatus.Active));
    expect(res.statusCode).toBe(200);

    const updatedLoyaltyTask = await db.findOneById<LoyaltyTask>(LoyaltyTask, savedLoyaltyTask.id);
    expect(updatedLoyaltyTask).toEqual(
      expect.objectContaining(
        updateAssetLoyaltyTask(LoyaltyTaskType.ReTweetTwitter, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
      ),
    );
    await db.deleteById(LoyaltyTask, savedLoyaltyTask.id);
  });

  test('get TweetTwitter LoyaltyTask by Id', async () => {
    const savedLoyaltyTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.TweetTwitter, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
    );
    const res = await request(admin)
      .get(`/admin/loyalty-project/${loyaltyProject.id}/loyalty-task/${savedLoyaltyTask.id}`)
      .set('Authorization', 'bearer ' + bearer);

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(
      expect.objectContaining(createAssetLoyaltyTask(LoyaltyTaskType.TweetTwitter, AssetLoyaltyTaskStatus.Active)),
    );
    await db.deleteById(LoyaltyTask, savedLoyaltyTask.id);
  });

  test('delete TweetTwitter LoyaltyTask by Id', async () => {
    const savedLoyaltyTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.TweetTwitter, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
    );
    const res = await request(admin)
      .delete(`/admin/loyalty-project/${loyaltyProject.id}/loyalty-task/${savedLoyaltyTask.id}`)
      .set('Authorization', 'bearer ' + bearer);

    expect(res.statusCode).toBe(200);

    const loyaltyTask = await db.findOneById<LoyaltyTask>(LoyaltyTask, savedLoyaltyTask.id);

    expect(loyaltyTask).toBe(undefined);
  });

  test('create ReTweetTwitter LoyaltyTask', async () => {
    const res = await request(admin)
      .post(`/admin/loyalty-project/${loyaltyProject.id}/loyalty-task`)
      .set('Authorization', 'bearer ' + bearer)
      .send(createAssetLoyaltyTask(LoyaltyTaskType.ReTweetTwitter, AssetLoyaltyTaskStatus.Active));
    expect(res.statusCode).toBe(200);

    const loyaltyTask = await db.findOneById<LoyaltyTask>(LoyaltyTask, res.body.id);
    expect(loyaltyTask).toEqual(
      expect.objectContaining(
        createAssetLoyaltyTask(LoyaltyTaskType.ReTweetTwitter, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
      ),
    );
    await db.deleteById(LoyaltyTask, loyaltyTask.id);
  });

  test('update ReTweetTwitter to Suggestion LoyaltyTask', async () => {
    const savedLoyaltyTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.ReTweetTwitter, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
    );

    const res = await request(admin)
      .put(`/admin/loyalty-project/${loyaltyProject.id}/loyalty-task/${savedLoyaltyTask.id}`)
      .set('Authorization', 'bearer ' + bearer)
      .send(updateAssetLoyaltyTask(LoyaltyTaskType.Suggestion, AssetLoyaltyTaskStatus.Active));
    expect(res.statusCode).toBe(200);

    const updatedLoyaltyTask = await db.findOneById<LoyaltyTask>(LoyaltyTask, savedLoyaltyTask.id);
    expect(updatedLoyaltyTask).toEqual(
      expect.objectContaining(
        updateAssetLoyaltyTask(LoyaltyTaskType.Suggestion, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
      ),
    );
    await db.deleteById(LoyaltyTask, savedLoyaltyTask.id);
  });

  test('get ReTweetTwitter LoyaltyTask by Id', async () => {
    const savedLoyaltyTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.ReTweetTwitter, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
    );
    const res = await request(admin)
      .get(`/admin/loyalty-project/${loyaltyProject.id}/loyalty-task/${savedLoyaltyTask.id}`)
      .set('Authorization', 'bearer ' + bearer);

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(
      expect.objectContaining(createAssetLoyaltyTask(LoyaltyTaskType.ReTweetTwitter, AssetLoyaltyTaskStatus.Active)),
    );
    await db.deleteById(LoyaltyTask, savedLoyaltyTask.id);
  });

  test('delete ReTweetTwitter LoyaltyTask by Id', async () => {
    const savedLoyaltyTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.ReTweetTwitter, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
    );
    const res = await request(admin)
      .delete(`/admin/loyalty-project/${loyaltyProject.id}/loyalty-task/${savedLoyaltyTask.id}`)
      .set('Authorization', 'bearer ' + bearer);

    expect(res.statusCode).toBe(200);

    const loyaltyTask = await db.findOneById<LoyaltyTask>(LoyaltyTask, savedLoyaltyTask.id);

    expect(loyaltyTask).toBe(undefined);
  });

  test('create Suggestion LoyaltyTask', async () => {
    const res = await request(admin)
      .post(`/admin/loyalty-project/${loyaltyProject.id}/loyalty-task`)
      .set('Authorization', 'bearer ' + bearer)
      .send(createAssetLoyaltyTask(LoyaltyTaskType.Suggestion, AssetLoyaltyTaskStatus.Active));
    expect(res.statusCode).toBe(200);

    const loyaltyTask = await db.findOneById<LoyaltyTask>(LoyaltyTask, res.body.id);
    expect(loyaltyTask).toEqual(
      expect.objectContaining(
        createAssetLoyaltyTask(LoyaltyTaskType.Suggestion, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
      ),
    );
    await db.deleteById(LoyaltyTask, loyaltyTask.id);
  });

  test('update Suggestion to Email LoyaltyTask', async () => {
    const savedLoyaltyTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.Suggestion, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
    );

    const res = await request(admin)
      .put(`/admin/loyalty-project/${loyaltyProject.id}/loyalty-task/${savedLoyaltyTask.id}`)
      .set('Authorization', 'bearer ' + bearer)
      .send(updateAssetLoyaltyTask(LoyaltyTaskType.Email, AssetLoyaltyTaskStatus.Active));
    expect(res.statusCode).toBe(200);

    const updatedLoyaltyTask = await db.findOneById<LoyaltyTask>(LoyaltyTask, savedLoyaltyTask.id);
    expect(updatedLoyaltyTask).toEqual(
      expect.objectContaining(
        updateAssetLoyaltyTask(LoyaltyTaskType.Email, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
      ),
    );
    await db.deleteById(LoyaltyTask, savedLoyaltyTask.id);
  });

  test('get Suggestion LoyaltyTask by Id', async () => {
    const savedLoyaltyTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.Suggestion, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
    );
    const res = await request(admin)
      .get(`/admin/loyalty-project/${loyaltyProject.id}/loyalty-task/${savedLoyaltyTask.id}`)
      .set('Authorization', 'bearer ' + bearer);

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(
      expect.objectContaining(createAssetLoyaltyTask(LoyaltyTaskType.Suggestion, AssetLoyaltyTaskStatus.Active)),
    );
    await db.deleteById(LoyaltyTask, savedLoyaltyTask.id);
  });

  test('delete Suggestion LoyaltyTask by Id', async () => {
    const savedLoyaltyTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.Suggestion, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
    );
    const res = await request(admin)
      .delete(`/admin/loyalty-project/${loyaltyProject.id}/loyalty-task/${savedLoyaltyTask.id}`)
      .set('Authorization', 'bearer ' + bearer);

    expect(res.statusCode).toBe(200);

    const loyaltyTask = await db.findOneById<LoyaltyTask>(LoyaltyTask, savedLoyaltyTask.id);

    expect(loyaltyTask).toBe(undefined);
  });

  test('create Email LoyaltyTask', async () => {
    const res = await request(admin)
      .post(`/admin/loyalty-project/${loyaltyProject.id}/loyalty-task`)
      .set('Authorization', 'bearer ' + bearer)
      .send(createAssetLoyaltyTask(LoyaltyTaskType.Email, AssetLoyaltyTaskStatus.Active));
    expect(res.statusCode).toBe(200);

    const loyaltyTask = await db.findOneById<LoyaltyTask>(LoyaltyTask, res.body.id);
    expect(loyaltyTask).toEqual(
      expect.objectContaining(
        createAssetLoyaltyTask(LoyaltyTaskType.Email, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
      ),
    );
    await db.deleteById(LoyaltyTask, loyaltyTask.id);
  });

  test('update Email to JoinDiscordLoyaltyTask', async () => {
    const savedLoyaltyTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.Email, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
    );

    const res = await request(admin)
      .put(`/admin/loyalty-project/${loyaltyProject.id}/loyalty-task/${savedLoyaltyTask.id}`)
      .set('Authorization', 'bearer ' + bearer)
      .send(updateAssetLoyaltyTask(LoyaltyTaskType.JoinDiscord, AssetLoyaltyTaskStatus.Active));
    expect(res.statusCode).toBe(200);

    const updatedLoyaltyTask = await db.findOneById<LoyaltyTask>(LoyaltyTask, savedLoyaltyTask.id);
    expect(updatedLoyaltyTask).toEqual(
      expect.objectContaining(
        updateAssetLoyaltyTask(LoyaltyTaskType.JoinDiscord, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
      ),
    );
    await db.deleteById(LoyaltyTask, savedLoyaltyTask.id);
  });

  test('get Email LoyaltyTask by Id', async () => {
    const savedLoyaltyTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.Email, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
    );
    const res = await request(admin)
      .get(`/admin/loyalty-project/${loyaltyProject.id}/loyalty-task/${savedLoyaltyTask.id}`)
      .set('Authorization', 'bearer ' + bearer);

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(
      expect.objectContaining(createAssetLoyaltyTask(LoyaltyTaskType.Email, AssetLoyaltyTaskStatus.Active)),
    );
    await db.deleteById(LoyaltyTask, savedLoyaltyTask.id);
  });

  test('delete Email LoyaltyTask by Id', async () => {
    const savedLoyaltyTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.Email, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
    );
    const res = await request(admin)
      .delete(`/admin/loyalty-project/${loyaltyProject.id}/loyalty-task/${savedLoyaltyTask.id}`)
      .set('Authorization', 'bearer ' + bearer);

    expect(res.statusCode).toBe(200);

    const loyaltyTask = await db.findOneById<LoyaltyTask>(LoyaltyTask, savedLoyaltyTask.id);

    expect(loyaltyTask).toBe(undefined);
  });

  test('create JoinDiscord LoyaltyTask', async () => {
    const res = await request(admin)
      .post(`/admin/loyalty-project/${loyaltyProject.id}/loyalty-task`)
      .set('Authorization', 'bearer ' + bearer)
      .send(createAssetLoyaltyTask(LoyaltyTaskType.JoinDiscord, AssetLoyaltyTaskStatus.Active));
    expect(res.statusCode).toBe(200);

    const loyaltyTask = await db.findOneById<LoyaltyTask>(LoyaltyTask, res.body.id);
    expect(loyaltyTask).toEqual(
      expect.objectContaining(
        createAssetLoyaltyTask(LoyaltyTaskType.JoinDiscord, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
      ),
    );
    await db.deleteById(LoyaltyTask, loyaltyTask.id);
  });

  test('update JoinDiscord to RoleDiscord LoyaltyTask', async () => {
    const savedLoyaltyTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.JoinDiscord, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
    );

    const res = await request(admin)
      .put(`/admin/loyalty-project/${loyaltyProject.id}/loyalty-task/${savedLoyaltyTask.id}`)
      .set('Authorization', 'bearer ' + bearer)
      .send(updateAssetLoyaltyTask(LoyaltyTaskType.RoleDiscord, AssetLoyaltyTaskStatus.Active));
    expect(res.statusCode).toBe(200);

    const updatedLoyaltyTask = await db.findOneById<LoyaltyTask>(LoyaltyTask, savedLoyaltyTask.id);
    expect(updatedLoyaltyTask).toEqual(
      expect.objectContaining(
        updateAssetLoyaltyTask(LoyaltyTaskType.RoleDiscord, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
      ),
    );
    await db.deleteById(LoyaltyTask, savedLoyaltyTask.id);
  });

  test('get JoinDiscord LoyaltyTask by Id', async () => {
    const savedLoyaltyTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.JoinDiscord, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
    );
    const res = await request(admin)
      .get(`/admin/loyalty-project/${loyaltyProject.id}/loyalty-task/${savedLoyaltyTask.id}`)
      .set('Authorization', 'bearer ' + bearer);

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(
      expect.objectContaining(createAssetLoyaltyTask(LoyaltyTaskType.JoinDiscord, AssetLoyaltyTaskStatus.Active)),
    );
    await db.deleteById(LoyaltyTask, savedLoyaltyTask.id);
  });

  test('delete JoinDiscord LoyaltyTask by Id', async () => {
    const savedLoyaltyTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.JoinDiscord, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
    );
    const res = await request(admin)
      .delete(`/admin/loyalty-project/${loyaltyProject.id}/loyalty-task/${savedLoyaltyTask.id}`)
      .set('Authorization', 'bearer ' + bearer);

    expect(res.statusCode).toBe(200);

    const loyaltyTask = await db.findOneById<LoyaltyTask>(LoyaltyTask, savedLoyaltyTask.id);

    expect(loyaltyTask).toBe(undefined);
  });
  test('create RoleDiscord LoyaltyTask', async () => {
    const res = await request(admin)
      .post(`/admin/loyalty-project/${loyaltyProject.id}/loyalty-task`)
      .set('Authorization', 'bearer ' + bearer)
      .send(createAssetLoyaltyTask(LoyaltyTaskType.RoleDiscord, AssetLoyaltyTaskStatus.Active));
    expect(res.statusCode).toBe(200);

    const loyaltyTask = await db.findOneById<LoyaltyTask>(LoyaltyTask, res.body.id);
    expect(loyaltyTask).toEqual(
      expect.objectContaining(
        createAssetLoyaltyTask(LoyaltyTaskType.RoleDiscord, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
      ),
    );
    await db.deleteById(LoyaltyTask, loyaltyTask.id);
  });

  test('update RoleDiscord LoyaltyTask', async () => {
    const savedLoyaltyTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.RoleDiscord, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
    );

    const res = await request(admin)
      .put(`/admin/loyalty-project/${loyaltyProject.id}/loyalty-task/${savedLoyaltyTask.id}`)
      .set('Authorization', 'bearer ' + bearer)
      .send(updateAssetLoyaltyTask(LoyaltyTaskType.RoleDiscord, AssetLoyaltyTaskStatus.Active));
    expect(res.statusCode).toBe(200);

    const updatedLoyaltyTask = await db.findOneById<LoyaltyTask>(LoyaltyTask, savedLoyaltyTask.id);
    expect(updatedLoyaltyTask).toEqual(
      expect.objectContaining(
        updateAssetLoyaltyTask(LoyaltyTaskType.RoleDiscord, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
      ),
    );
    await db.deleteById(LoyaltyTask, savedLoyaltyTask.id);
  });

  test('get RoleDiscord LoyaltyTask by Id', async () => {
    const savedLoyaltyTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.RoleDiscord, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
    );
    const res = await request(admin)
      .get(`/admin/loyalty-project/${loyaltyProject.id}/loyalty-task/${savedLoyaltyTask.id}`)
      .set('Authorization', 'bearer ' + bearer);

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(
      expect.objectContaining(createAssetLoyaltyTask(LoyaltyTaskType.RoleDiscord, AssetLoyaltyTaskStatus.Active)),
    );
    await db.deleteById(LoyaltyTask, savedLoyaltyTask.id);
  });

  test('delete RoleDiscord LoyaltyTask by Id', async () => {
    const savedLoyaltyTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.RoleDiscord, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
    );
    const res = await request(admin)
      .delete(`/admin/loyalty-project/${loyaltyProject.id}/loyalty-task/${savedLoyaltyTask.id}`)
      .set('Authorization', 'bearer ' + bearer);

    expect(res.statusCode).toBe(200);

    const loyaltyTask = await db.findOneById<LoyaltyTask>(LoyaltyTask, savedLoyaltyTask.id);

    expect(loyaltyTask).toBe(undefined);
  });
});
