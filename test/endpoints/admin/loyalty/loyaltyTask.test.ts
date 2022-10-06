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
import { LoyaltyTaskType } from '../../../../src/shared/interfaces';
import { LoyaltyTask, LoyaltyProject } from '../../../../src/db/entity';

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
    expect(res.statusCode).toBe(200);

    const loyaltyTask = await db.findOneById<LoyaltyTask>(LoyaltyTask, res.body.id);
    expect(loyaltyTask).toEqual(
      expect.objectContaining(
        createAssetLoyaltyTask(LoyaltyTaskType.Fulfilled, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
      ),
    );
    await db.deleteById(LoyaltyTask, loyaltyTask.id);
  });

  test('update Fulfilled LoyaltyTask', async () => {
    const savedLoyaltyTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.Fulfilled, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
    );

    const res = await request(admin)
      .put(`/admin/loyalty-project/${loyaltyProject.id}/loyalty-task/${savedLoyaltyTask.id}`)
      .set('Authorization', 'bearer ' + bearer)
      .send(updateAssetLoyaltyTask(LoyaltyTaskType.Fulfilled, AssetLoyaltyTaskStatus.Active));
    expect(res.statusCode).toBe(200);

    const updatedLoyaltyTask = await db.findOneById<LoyaltyTask>(LoyaltyTask, savedLoyaltyTask.id);
    expect(updatedLoyaltyTask).toEqual(
      expect.objectContaining(
        updateAssetLoyaltyTask(LoyaltyTaskType.Fulfilled, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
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
      .get(`/admin/loyalty-project/${loyaltyProject.id}/loyalty-task/${savedLoyaltyTask.id}`)
      .set('Authorization', 'bearer ' + bearer);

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

  test('update VisitLink LoyaltyTask', async () => {
    const savedLoyaltyTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.VisitLink, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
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
});
