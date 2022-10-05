import 'jest';
import request from 'supertest';
import { Connection } from 'typeorm';

import { admin } from '../../../../src/admin/app';
import { constants } from '../../../../src/admin/config/constants';
import { generateToken } from '../../../../src/shared/services/generateToken';
import { loginCredentials } from '../../../assets/login';
import { AssetLoyaltyProjectType, createLoyaltyProject } from '../../../assets/loyaltyProject';
import { dbClear, dbConnection, TestDb } from '../../../testDb';
import { LoyaltyProject } from './../../../../src/db/entity/LoyaltyProject';

describe('test admin loyalty project endpoints', () => {
  let connection: Connection;
  let bearer;
  let db: TestDb;
  let removeLoyaltyProjectIds: number[] = [];
  beforeAll(async () => {
    bearer = generateToken(loginCredentials.correct.login, loginCredentials.correct.password, constants.AUTH_ENV);
    connection = await dbConnection();
    db = new TestDb(connection);
  });

  afterAll(async () => {
    await dbClear(connection, LoyaltyProject, 'id', removeLoyaltyProjectIds);
    await connection.close();
  });

  test('create LoyaltyProject', async () => {
    const res = await request(admin)
      .post('/admin/loyalty-project')
      .set('Authorization', 'bearer ' + bearer)
      .send(createLoyaltyProject(AssetLoyaltyProjectType.Active));
    expect(res.statusCode).toBe(200);

    removeLoyaltyProjectIds.push(res.body.id);

    const loyaltyProject = await db.findOneById<LoyaltyProject>(LoyaltyProject, res.body.id);
    expect(loyaltyProject.id).toBe(res.body.id);
    await db.deleteById(LoyaltyProject, loyaltyProject.id);
  });
});
