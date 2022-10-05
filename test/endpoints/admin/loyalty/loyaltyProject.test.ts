import 'jest';
import request from 'supertest';
import { Connection } from 'typeorm';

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
import { dbClear, dbConnection, TestDb } from '../../../testDb';
import { LoyaltyProject } from './../../../../src/db/entity/LoyaltyProject';

describe('test admin loyalty project endpoints', () => {
  let connection: Connection;
  let bearer;
  let db: TestDb;
  beforeAll(async () => {
    bearer = generateToken(loginCredentials.correct.login, loginCredentials.correct.password, constants.AUTH_ENV);
    connection = await dbConnection();
    db = new TestDb(connection);
  });

  afterAll(async () => {
    await connection.close();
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
      .post('/admin/loyalty-project')
      .set('Authorization', 'bearer ' + bearer)
      .send(createLoyaltyProject(AssetLoyaltyProjectType.Active));
    expect(res.statusCode).toBe(200);

    const updatedLoyaltyProject = await db.findOneById<LoyaltyProject>(LoyaltyProject, savedLoyaltyProject.id);
    expect(updatedLoyaltyProject).toEqual(expect.objectContaining(updatedLoyaltyProject));

    await db.deleteById(LoyaltyProject, updatedLoyaltyProject.id);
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
