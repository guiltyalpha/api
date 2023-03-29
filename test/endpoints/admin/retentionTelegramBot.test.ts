import 'jest';
import request from 'supertest';

import { admin } from '../../../src/admin/app';
import { dbClear, dbConnection, TestDb } from '../../testDb';
import { Investor, TwitterUser, GoogleUser } from '../../../src/db/entity';
import { createInvestor, createTwitterUser, createGoogleUser } from '../../assets/retentionTelegramBot';

describe('test retention telegram bot endpoints', () => {
  let connection;
  let db: TestDb;
  let deleteInvestorId: number;
  let deleteTwitterUserId: number;
  let deleteGoogleUserId: number;

  beforeAll(async () => {
    connection = await dbConnection();
    db = new TestDb(connection);

    const savedInvestor = await db.save<Investor>(Investor, createInvestor());
    deleteInvestorId = savedInvestor.id;

    const savedTwitterUser = await db.save<TwitterUser>(
      TwitterUser,
      createTwitterUser({ investorId: savedInvestor.id }),
    );
    deleteTwitterUserId = savedTwitterUser.id;

    const savedGoogleUser = await db.save<GoogleUser>(
      GoogleUser,
      createGoogleUser({ investorId: savedInvestor.id }),
    );
    deleteGoogleUserId = savedGoogleUser.id;
  });

  afterAll(async () => {
    await dbClear(connection, Investor, 'id', [deleteInvestorId]);
    await dbClear(connection, TwitterUser, 'id', [deleteTwitterUserId]);
    await dbClear(connection, GoogleUser, 'id', [deleteGoogleUserId]);
    await connection.close();
  });

  test('check twitter user registration', async () => {
    const twitterUser = await db.findOneById<TwitterUser>(TwitterUser, deleteTwitterUserId);

    const positiveRes = await request(admin).get(`/admin/is-registered/twitter/${twitterUser.twitterUsername}`);
    expect(positiveRes.body.registered).toEqual(true);

    const negativeRes = await request(admin).get(`/admin/is-registered/twitter/nonExistentTwitterUsername`);
    expect(negativeRes.body.registered).toEqual(false);
  });

  test('check google user registration', async () => {
    const googleUser = await db.findOneById<GoogleUser>(GoogleUser, deleteGoogleUserId);

    const positiveRes = await request(admin).get(`/admin/is-registered/google/${googleUser.googleUsername}`);
    expect(positiveRes.body.registered).toEqual(true);

    const negativeRes = await request(admin).get(`/admin/is-registered/google/nonExistentGoogleUsername`);
    expect(negativeRes.body.registered).toEqual(false);
  });
});
