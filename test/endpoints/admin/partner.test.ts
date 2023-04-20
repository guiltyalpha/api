import 'jest';
import request from 'supertest';

import { admin } from '../../../src/admin/app';
import { constants } from '../../../src/admin/config/constants';
import { generateToken } from '../../../src/shared/services/generateToken';
import { Partner } from '../../../src/db/entity';
import { loginCredentials } from '../../assets/login';
import { createPartner, failedCreatePartner, updatePartner } from '../../assets/partner';

import { dbClear, dbConnection, TestDb } from '../../testDb';

describe('test admin sale endpoints', () => {
  let connection, bearer;
  const deletePartnerIds: number[] = [];
  let db: TestDb;
  beforeAll(async () => {
    bearer = generateToken(loginCredentials.correct.login, loginCredentials.correct.password, constants.AUTH_ENV);
    connection = await dbConnection();
    db = new TestDb(connection);
  });

  afterAll(async () => {
    await dbClear(connection, Partner, 'id', deletePartnerIds);
    await connection.close();
  });

  test('create partner', async () => {
    const res = await request(admin)
      .post('/admin/partner')
      .set('Authorization', 'bearer ' + bearer)
      .send(createPartner());

    expect(res.statusCode).toBe(200);

    const partner = await db.findOneById<Partner>(Partner, res.body.id);
    expect(partner.id).toBe(res.body.id);
    expect(partner).toEqual(
      expect.objectContaining(
        createPartner({
          status: true,
          priorityNumber: 1,
        }),
      ),
    );

    deletePartnerIds.push(partner.id);
    await db.deleteById(Partner, partner.id);
  });

  test('update partner by partnerId', async () => {
    const savedPartner = await db.save<Partner>(Partner, createPartner());
    deletePartnerIds.push(savedPartner.id);

    const res = await request(admin)
      .put(`/admin/partner/${savedPartner.id}`)
      .set('Authorization', 'bearer ' + bearer)
      .send(updatePartner);
    expect(res.statusCode).toBe(200);

    const updatedNetwork = await db.findOneById<Partner>(Partner, savedPartner.id);
    console.log(updatedNetwork);
    expect(updatedNetwork).toEqual(expect.objectContaining(updatePartner));
    await db.deleteById(Partner, savedPartner.id);
  });

  test('update partner priorityNumber', async () => {
    const savedFirstPartner = await db.save<Partner>(Partner, createPartner({ priorityNumber: 1 }));
    const savedSecondPartner = await db.save<Partner>(Partner, createPartner({ priorityNumber: 2 }));
    deletePartnerIds.push(savedFirstPartner.id);

    const res = await request(admin)
      .put(`/admin/partner/${savedSecondPartner.id}`)
      .set('Authorization', 'bearer ' + bearer)
      .send({
        priorityNumber: 1,
      });
    expect(res.statusCode).toBe(200);

    const partnerWithPriority1 = await db.findOneById<Partner>(Partner, savedSecondPartner.id);
    const partnerWithPriority2 = await db.findOneById<Partner>(Partner, savedFirstPartner.id);

    expect(partnerWithPriority2.priorityNumber).toBeGreaterThan(partnerWithPriority1.priorityNumber);

    await db.deleteById(Partner, savedFirstPartner.id);
    await db.deleteById(Partner, savedSecondPartner.id);
  });

  test('delete partner', async () => {
    const savedPartner = await db.save<Partner>(Partner, createPartner());
    deletePartnerIds.push(savedPartner.id);

    const removePartner = await request(admin)
      .delete(`/admin/partner/${savedPartner.id}`)
      .set('Authorization', 'bearer ' + bearer);

    expect(removePartner.statusCode).toBe(200);

    const partner = await db.findOneById<Partner>(Partner, savedPartner.id);

    expect(partner).toBe(undefined);
  });

  test('create partner with failed validating', async () => {
    const res = await request(admin)
      .post('/admin/partner')
      .set('Authorization', 'bearer ' + bearer)
      .send(failedCreatePartner);

    expect(res.statusCode).toBe(400);
  });

  test('update partner by failed partnerId', async () => {
    const res = await request(admin)
      .put(`/admin/partner/0`)
      .set('Authorization', 'bearer ' + bearer)
      .send();
    expect(res.statusCode).toBe(400);
  });

  test('delete partner by failed partnerId', async () => {
    const res = await request(admin)
      .delete(`/admin/partner/0`)
      .set('Authorization', 'bearer ' + bearer)
      .send();

    expect(res.statusCode).toBe(400);
  });
});
