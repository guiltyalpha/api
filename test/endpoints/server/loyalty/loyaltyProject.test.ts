import 'jest';
import request from 'supertest';
import { Connection } from 'typeorm';
import { LoyaltyProject } from '../../../../src/db/entity';

import { server } from '../../../../src/server/app';
import { getAuthToken } from '../../../assets/authToken';
import { AssetLoyaltyProjectType, createLoyaltyProject, frontendLoyaltyTask } from '../../../assets/loyaltyProject';

import { dbConnection, TestDb } from '../../../testDb';

describe('test server loyalty projects endpoint', () => {
  let connection: Connection;
  let bearer;
  let db: TestDb;

  beforeAll(async () => {
    bearer = getAuthToken();
    connection = await dbConnection();
    db = new TestDb(connection);
  });

  afterAll(async () => {
    await connection.close();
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
    expect(res.body.all.length).toBe(2);
    expect(res.body.participated.length).toBe(0);
    expect(res.body.taskTypes.length).toBe(0);

    const respondedActiveLoyaltyProject = res.body.all.find((aProject) => aProject.id === activeLoyaltyProject.id);
    const respondedExpiredLoyaltyProject = res.body.all.find((aProject) => aProject.id === expiredLoyaltyProject.id);

    expect(respondedActiveLoyaltyProject).toEqual(expect.objectContaining(frontendLoyaltyTask(activeLoyaltyProject)));
    expect(respondedExpiredLoyaltyProject).toEqual(expect.objectContaining(frontendLoyaltyTask(expiredLoyaltyProject)));

    await db.deleteByIds(LoyaltyProject, [activeLoyaltyProject.id, expiredLoyaltyProject.id]);
  });
});
