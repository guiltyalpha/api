import 'jest';
import request from 'supertest';

import { admin } from '../../../src/admin/app';
import { ShortLink } from '../../../src/db/entity/ShortLink';
import { loginCredentials } from '../../assets/login';
import { createShortLink, deleteShortLink } from '../../assets/shortLink';

import { dbClear, dbConnection } from '../../testDb';

describe('test admin sale endpoints', () => {
  let connection, bearer;
  beforeAll(async () => {
    connection = await dbConnection();
  });

  afterAll(async () => {
    await dbClear(connection, ShortLink, 'shortLink', [`'${createShortLink.shortLink}'`]);
    await connection.close();
  });

  test('get bearer for shortlink endpoints', async () => {
    const res = await request(admin).post('/login').send(loginCredentials.correct);

    expect(res.statusCode).toBe(200);
    expect(typeof res.body.token).toBe('string');

    bearer = res.body.token;
  });

  test('create short-link', async () => {
    const res = await request(admin)
      .post('/admin/short-link')
      .set('Authorization', 'bearer ' + bearer)
      .send(createShortLink);

    expect(res.statusCode).toBe(200);
  });

  test('delete short-link', async () => {
    const res = await request(admin)
      .delete(`/admin/short-link`)
      .set('Authorization', 'bearer ' + bearer)
      .send(deleteShortLink);

    expect(res.statusCode).toBe(200);
  });
});
