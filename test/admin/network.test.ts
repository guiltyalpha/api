import 'jest';
import request from 'supertest';

import { admin } from '../../src/admin/app';
import { loginCredentials } from '../assets/login';
import { createNetwork, updateNetwork } from '../assets/network';

import { dbClear, dbConnection } from '../testDb';

describe('test admin sale endpoints', () => {
  let connection;
  beforeAll(async () => {
    jest.setTimeout(10000);
    connection = await dbConnection();
    await dbClear(connection);
  });

  afterAll(async () => {
    jest.setTimeout(10000);
    await dbClear(connection);
    await connection.close();
  });

  let bearer, networkId;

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
