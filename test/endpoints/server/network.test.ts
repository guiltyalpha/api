import 'jest';
import request from 'supertest';

import { server } from '../../../src/server/app';
import { Network } from '../../../src/db/entity/Network';
import { createNetwork, savedNetwork } from '../../assets/network';

import { dbClear, dbConnection, dbSave, TestDb } from '../../testDb';

describe('test server network endpoint', () => {
  let connection;
  let db: TestDb;
  const networkIds: number[] = [];
  beforeAll(async () => {
    connection = await dbConnection();
    db = new TestDb(connection);
  });

  afterAll(async () => {
    await dbClear(connection, Network, 'id', networkIds);
    await connection.close();
  });

  test('get network and check', async () => {
    const savedNetworkRecord = await db.save<Network>(Network, createNetwork);
    networkIds.push(savedNetworkRecord.id);

    const res = await request(server).get(`/api/networks`);

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(expect.arrayContaining([expect.objectContaining(savedNetwork)]));

    await db.deleteById(Network, savedNetworkRecord.id);
  }, 100_000);
});
