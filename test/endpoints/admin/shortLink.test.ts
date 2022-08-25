import 'jest';
import request from 'supertest';

import { admin } from '../../../src/admin/app';
import { generateToken } from '../../../src/shared/services/generateToken';
import { ShortLink } from '../../../src/db/entity/ShortLink';
import { loginCredentials } from '../../assets/login';
import { createShortLink, failedCreateShortLink, updateShortLink } from '../../assets/shortLink';
import { constants } from '../../../src/admin/config/constants';

import { dbClear, dbConnection, TestDb } from '../../testDb';

describe('test admin sale endpoints', () => {
  const shortLinkIds: number[] = [];
  let connection, bearer;
  let db: TestDb;
  beforeAll(async () => {
    bearer = generateToken(loginCredentials.correct.login, loginCredentials.correct.password, constants.AUTH_ENV);
    connection = await dbConnection();
    db = new TestDb(connection);
  });

  afterAll(async () => {
    await dbClear(connection, ShortLink, 'id', shortLinkIds);
    await connection.close();
  });

  test('create short-link', async () => {
    const res = await request(admin)
      .post('/admin/short-link')
      .set('Authorization', 'bearer ' + bearer)
      .send(createShortLink);

    expect(res.statusCode).toBe(200);
    expect(typeof res.body.id).toBe('number');

    shortLinkIds.push(res.body.id);

    const shortLink = await db.findOneById<ShortLink>(ShortLink, res.body.id);
    expect(shortLink.id).toBe(res.body.id);
    await db.deleteById(ShortLink, shortLink.id);
  });

  test('update short-link', async () => {
    const shortLink = await db.save<ShortLink>(ShortLink, createShortLink);
    shortLinkIds.push(shortLink.id);

    const res = await request(admin)
      .put(`/admin/short-link/${shortLink.id}`)
      .set('Authorization', 'bearer ' + bearer)
      .send(updateShortLink);

    expect(res.statusCode).toBe(200);

    const updatedShortLink = await db.findOneById<ShortLink>(ShortLink, shortLink.id);
    expect(updatedShortLink).toEqual(expect.objectContaining(updateShortLink));
    await db.deleteById(ShortLink, shortLink.id);
  });

  test('get shortlinks', async () => {
    const savedShortLink = await db.save<ShortLink>(ShortLink, createShortLink);
    shortLinkIds.push(savedShortLink.id);

    const responsedShortLinks = await request(admin)
      .get(`/admin/short-link`)
      .set('Authorization', 'bearer ' + bearer);

    expect(responsedShortLinks.statusCode).toBe(200);

    const respondedSale = responsedShortLinks.body.find((aShortLink) => aShortLink.id === savedShortLink.id);

    expect(savedShortLink).toEqual(expect.objectContaining(respondedSale));
    await db.deleteById(ShortLink, savedShortLink.id);
  });

  test('delete short-link', async () => {
    const savedShortLink = await db.save<ShortLink>(ShortLink, createShortLink);
    shortLinkIds.push(savedShortLink.id);

    const res = await request(admin)
      .delete(`/admin/short-link/${savedShortLink.id}`)
      .set('Authorization', 'bearer ' + bearer)
      .send();

    expect(res.statusCode).toBe(200);

    const shortLink = await db.findOneById<ShortLink>(ShortLink, savedShortLink.id);
    expect(shortLink).toBe(undefined);
  });

  test('create short-link with failed validating', async () => {
    const res = await request(admin)
      .post('/admin/short-link')
      .set('Authorization', 'bearer ' + bearer)
      .send(failedCreateShortLink);

    expect(res.statusCode).toBe(400);
  });

  test('update short-link with wrong id', async () => {
    const res = await request(admin)
      .put('/admin/short-link/0')
      .set('Authorization', 'bearer ' + bearer)
      .send();

    expect(res.statusCode).toBe(400);
  });

  test('delete short-link with wrong id', async () => {
    const res = await request(admin)
      .delete('/admin/short-link/0')
      .set('Authorization', 'bearer ' + bearer)
      .send();

    expect(res.statusCode).toBe(400);
  });
});
