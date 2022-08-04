import 'jest';
import request from 'supertest';

import { server } from '../../../src/server/app';
import { Network } from '../../../src/db/entity/Network';
import { createNetwork, savedNetwork } from '../../assets/network';

import { dbClear, dbConnection, dbSave } from '../../testDb';

describe('test server network endpoint', () => {
  let connection, bearer, networkId;
  beforeAll(async () => {
    connection = await dbConnection();
    const savedNetwork = await dbSave(connection, Network, createNetwork);
    networkId = savedNetwork.id as number;
  });

  afterAll(async () => {
    await dbClear(connection, Network, 'id', [networkId]);
    await connection.close();
  });

  test('get network and check', async () => {
    const res = await request(server)
      .get(`/api/networks`)
      .set('Authorization', 'bearer ' + bearer);

    expect(res.statusCode).toBe(200);
    expect(res.body[0]).toEqual(expect.objectContaining(savedNetwork));
  });
});
