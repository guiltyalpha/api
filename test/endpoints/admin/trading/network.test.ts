import 'jest';
import request from 'supertest';

import { admin } from '../../../../src/admin/app';
import { generateToken } from '../../../../src/shared/services/generateToken';
import { Network } from '../../../../src/db/entity/Network';
import { loginCredentials } from '../../../assets/login';
import { createNetwork, failedCreateNetwork, updateNetwork } from '../../../assets/network';
import { constants } from '../../../../src/admin/config/constants';

import { dbClear, dbConnection, TestDb } from '../../../testDb';

describe('test admin sale endpoints', () => {
  let connection, bearer;
  const deleteNetworkIds: number[] = [];
  let db: TestDb;
  beforeAll(async () => {
    bearer = generateToken(loginCredentials.correct.login, loginCredentials.correct.password, constants.AUTH_ENV);
    connection = await dbConnection();
    db = new TestDb(connection);
  }, 1000000);

  afterAll(async () => {
    await dbClear(connection, Network, 'id', deleteNetworkIds);
    await connection.close();
  });

  test('create network', async () => {
    const res = await request(admin)
      .post('/admin/network')
      .set('Authorization', 'bearer ' + bearer)
      .send(createNetwork);

    expect(res.statusCode).toBe(200);

    const network = await db.findOneById<Network>(Network, res.body.id);
    expect(network.id).toBe(res.body.id);

    deleteNetworkIds.push(network.id);
    await db.deleteById(Network, network.id);
  });

  test('update network by saleId', async () => {
    const savedNetwork = await db.save<Network>(Network, createNetwork);
    deleteNetworkIds.push(savedNetwork.id);

    const res = await request(admin)
      .put(`/admin/network/${savedNetwork.id}`)
      .set('Authorization', 'bearer ' + bearer)
      .send(updateNetwork);
    expect(res.statusCode).toBe(200);

    const updatedNetwork = await db.findOneById<Network>(Network, savedNetwork.id);
    expect(updatedNetwork).toEqual(expect.objectContaining(updateNetwork));
    await db.deleteById(Network, savedNetwork.id);
  });

  test('get network and check updates', async () => {
    const savedNetwork = await db.save<Network>(Network, createNetwork);
    deleteNetworkIds.push(savedNetwork.id);

    const res = await request(admin)
      .get(`/admin/network`)
      .set('Authorization', 'bearer ' + bearer);
    expect(res.statusCode).toBe(200);

    const respondedNetwork = res.body.find((aNetwork) => aNetwork.id === savedNetwork.id);
    expect(respondedNetwork).toEqual(
      expect.objectContaining({ ...savedNetwork, createdAt: savedNetwork.createdAt.toISOString() }),
    );
    await db.deleteById(Network, savedNetwork.id);
  });

  test('delete network', async () => {
    const savedNetwork = await db.save<Network>(Network, createNetwork);
    deleteNetworkIds.push(savedNetwork.id);

    const removeSale = await request(admin)
      .delete(`/admin/network/${savedNetwork.id}`)
      .set('Authorization', 'bearer ' + bearer);

    expect(removeSale.statusCode).toBe(200);

    const network = await db.findOneById<Network>(Network, savedNetwork.id);

    expect(network).toBe(undefined);
  });

  test('create network with failed validating', async () => {
    const res = await request(admin)
      .post('/admin/network')
      .set('Authorization', 'bearer ' + bearer)
      .send(failedCreateNetwork);

    expect(res.statusCode).toBe(400);
  });

  test('update network by failed networkId', async () => {
    const res = await request(admin)
      .put(`/admin/network/0`)
      .set('Authorization', 'bearer ' + bearer)
      .send(updateNetwork);
    expect(res.statusCode).toBe(400);
  });

  test('delete network by failed networkId', async () => {
    const res = await request(admin)
      .delete(`/admin/network/0`)
      .set('Authorization', 'bearer ' + bearer)
      .send();

    expect(res.statusCode).toBe(400);
  });
});
