import 'jest';
import request from 'supertest';

import { admin } from '../../../src/admin/app';
import { Network } from '../../../src/db/entity/Network';
import { loginCredentials } from '../../assets/login';
import { createNetwork, updateNetwork } from '../../assets/network';

import { dbClear, dbConnection } from '../../testDb';

describe('test admin sale endpoints', () => {
  let connection, bearer, networkId;
  const deleteNetworkIds: number[] = [];
  beforeAll(async () => {
    connection = await dbConnection();
  });

  afterAll(async () => {
    jest.setTimeout(10000);
    await dbClear(connection, Network, deleteNetworkIds);
    await connection.close();
  });

  test('get bearer for network endpoints', async () => {
    const res = await request(admin).post('/login').send(loginCredentials.correct);

    expect(res.statusCode).toBe(200);
    expect(typeof res.body.token).toBe('string');

    bearer = res.body.token;
  });

  test('create network', async () => {
    const projectResponse = await request(admin)
      .post('/admin/network')
      .set('Authorization', 'bearer ' + bearer)
      .send(createNetwork);

    expect(projectResponse.statusCode).toBe(200);

    networkId = projectResponse.body.id;
    deleteNetworkIds.push(networkId);
  });

  test('update network by saleId', async () => {
    const res = await request(admin)
      .put(`/admin/network/${networkId}`)
      .set('Authorization', 'bearer ' + bearer)
      .send(updateNetwork);

    expect(res.statusCode).toBe(200);
  });

  test('get network and check updates', async () => {
    const res = await request(admin)
      .get(`/admin/network`)
      .set('Authorization', 'bearer ' + bearer);

    expect(res.statusCode).toBe(200);
    expect(res.body[0]).toEqual(expect.objectContaining(updateNetwork));
  });

  test('delete network', async () => {
    const removeSale = await request(admin)
      .delete(`/admin/network/${networkId}`)
      .set('Authorization', 'bearer ' + bearer);

    expect(removeSale.statusCode).toBe(200);
  });
});
