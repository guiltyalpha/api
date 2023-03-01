import 'jest';
import request from 'supertest';
import { Connection, getRepository } from 'typeorm';

import { admin } from '../../../../src/admin/app';
import { constants } from '../../../../src/admin/config/constants';
import { generateToken } from '../../../../src/shared/services/generateToken';
import { loginCredentials } from '../../../assets/login';
import {
  AssetLoyaltyProjectType,
  createLoyaltyProject,
  failedCreateLoyaltyProject,
  updatedLoyaltyProject,
} from '../../../assets/loyaltyProject';
import { dbConnection, TestDb } from '../../../testDb';
import { LoyaltyProject } from './../../../../src/db/entity/LoyaltyProject';
import { LoyaltyTask } from '../../../../src/db/entity';
import { AssetLoyaltyTaskStatus, createAssetLoyaltyTask } from '../../../assets/loyaltyTask';
import { server } from '../../../../src/server/app';
import { getAuthToken } from '../../../assets/authToken';
import { LoyaltyTaskType } from '../../../../src/shared/types/interfaces/loyalty';
jest.setTimeout(100000);

describe('test admin loyalty project endpoints', () => {
  let connection: Connection;
  let bearer;
  let serverBearer;
  let db: TestDb;
  beforeAll(async () => {
    bearer = generateToken(loginCredentials.correct.login, loginCredentials.correct.password, constants.AUTH_ENV);
    serverBearer = getAuthToken();
    connection = await dbConnection();
    db = new TestDb(connection);
  });

  afterAll(async () => {
    await connection.close();
  });

  test('localize existing projects', async () => {
    const password = 'wkjehrw23';
    const loyaltyProject = await db.save<LoyaltyProject>(
      LoyaltyProject,
      createLoyaltyProject(AssetLoyaltyProjectType.Active),
    );
    await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.Fulfilled, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
    );
    const res = await request(admin)
      .post(`/admin/loyalty-project/localize/`)
      .set('Authorization', 'bearer ' + bearer)
      .send({ languages: ['uk'] })
      .then(async (data) => {
        return await request(server)
          .get(`/api/loyalty-project/${loyaltyProject.linkTitle}`)
          .set('Authorization', 'bearer ' + serverBearer)
          .set('Language', 'uk');
      });
    console.log(loyaltyProject.linkTitle);
    expect(res.statusCode).toBe(200);
    expect(res.body.loyaltyTasks[0].body.description).toEqual('Опис тесту Виконане завдання на лояльність');
  });

  test('create LoyaltyProject', async () => {
    const res = await request(admin)
      .post('/admin/loyalty-project')
      .set('Authorization', 'bearer ' + bearer)
      .send(createLoyaltyProject(AssetLoyaltyProjectType.Active));
    expect(res.statusCode).toBe(200);

    const loyaltyProject = await db.findOneById<LoyaltyProject>(LoyaltyProject, res.body.id);
    expect(loyaltyProject.id).toBe(res.body.id);
    await db.deleteById(LoyaltyProject, loyaltyProject.id);
  });

  test('update LoyaltyProject', async () => {
    const savedLoyaltyProject = await db.save<LoyaltyProject>(
      LoyaltyProject,
      createLoyaltyProject(AssetLoyaltyProjectType.Active),
    );

    const res = await request(admin)
      .put(`/admin/loyalty-project/${savedLoyaltyProject.id}`)
      .set('Authorization', 'bearer ' + bearer)
      .send(updatedLoyaltyProject);
    expect(res.statusCode).toBe(200);

    const updLoyaltyProject = await db.findOneById<LoyaltyProject>(LoyaltyProject, savedLoyaltyProject.id);
    expect(updLoyaltyProject).toEqual(expect.objectContaining(updatedLoyaltyProject));

    await db.deleteById(LoyaltyProject, updLoyaltyProject.id);
  });

  test('get LoyaltyProject by Id', async () => {
    const savedLoyaltyProject = await db.save<LoyaltyProject>(
      LoyaltyProject,
      createLoyaltyProject(AssetLoyaltyProjectType.Active),
    );
    const res = await request(admin)
      .get(`/admin/loyalty-project/${savedLoyaltyProject.id}`)
      .set('Authorization', 'bearer ' + bearer);

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(
      expect.objectContaining({
        ...savedLoyaltyProject,
        startAt: savedLoyaltyProject.startAt.toISOString(),
        endAt: savedLoyaltyProject.endAt.toISOString(),
      }),
    );
    await db.deleteById(LoyaltyProject, savedLoyaltyProject.id);
  });

  test('delete LoyaltyProject by Id', async () => {
    const savedLoyaltyProject = await db.save<LoyaltyProject>(
      LoyaltyProject,
      createLoyaltyProject(AssetLoyaltyProjectType.Active),
    );
    const res = await request(admin)
      .delete(`/admin/loyalty-project/${savedLoyaltyProject.id}`)
      .set('Authorization', 'bearer ' + bearer);

    expect(res.statusCode).toBe(200);

    const loyaltyProject = await db.findOneById<LoyaltyProject>(LoyaltyProject, savedLoyaltyProject.id);

    expect(loyaltyProject).toBe(undefined);
  });

  test('create LoyaltyProject with failed validating', async () => {
    const loyaltyProjectResponse = await request(admin)
      .post('/admin/loyalty-project')
      .set('Authorization', 'bearer ' + bearer)
      .send(failedCreateLoyaltyProject);

    expect(loyaltyProjectResponse.statusCode).toBe(400);
  });

  test('update LoyaltyProject with wrong Id', async () => {
    const loyaltyProjectResponse = await request(admin)
      .put(`/admin/loyalty-project/0}`)
      .set('Authorization', 'bearer ' + bearer)
      .send();

    expect(loyaltyProjectResponse.statusCode).toBe(400);
  });

  test('delete LoyaltyProject with wrong Id', async () => {
    const loyaltyProjectResponse = await request(admin)
      .delete(`/admin/loyalty-project/0}`)
      .set('Authorization', 'bearer ' + bearer);

    expect(loyaltyProjectResponse.statusCode).toBe(400);
  });
});
