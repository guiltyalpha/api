import 'jest';
import request from 'supertest';

import { server } from '../../../src/server/app';
import { LoyaltyEvent } from '../../../src/db/entity/LoyaltyEvent';
import { loyaltyEventBody } from '../../assets/loyaltyEvent';

import { dbClear, dbConnection, dbSave, TestDb } from '../../testDb';

describe('test server network endpoint', () => {
  let connection;
  let db: TestDb;
  const eventsIds: number[] = [];
  beforeAll(async () => {
    connection = await dbConnection();
    db = new TestDb(connection);
    const savedEvent = await db.save<LoyaltyEvent>(LoyaltyEvent, loyaltyEventBody);
    eventsIds.push(savedEvent.id);
  });

  afterAll(async () => {
    await dbClear(connection, LoyaltyEvent, 'id', eventsIds);
    await connection.close();
  });

  test('get loyalty Events', async () => {
    const res = await request(server).get(`/api/loyalty-event`);
    console.log(res.body)
    expect(res.statusCode).toBe(200);
    expect(res.body.title).toBe(loyaltyEventBody.title);
  }, 100_000);
});
