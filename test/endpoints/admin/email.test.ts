import 'jest';
import request from 'supertest';

import { admin } from '../../../src/admin/app';
import { emailList } from './../../assets/email';
import { loginCredentials } from '../../assets/login';
import { dbConnection, dbTruncate } from '../../testDb';
import { EmailSubscription } from '../../../src/db/entity/EmailSubscription';

describe('test admin email endpoints', () => {
  let connection, bearer;
  beforeAll(async () => {
    connection = await dbConnection();
  });

  afterAll(async () => {
    await dbTruncate(connection, EmailSubscription);
    await connection.close();
  });

  test('get bearer for decimals endpoints', async () => {
    const res = await request(admin).post('/login').send(loginCredentials.correct);

    expect(res.statusCode).toBe(200);
    expect(typeof res.body.token).toBe('string');

    bearer = res.body.token;
  });

  test('save emails', async () => {
    const res = await request(admin)
      .post('/admin/email')
      .set('Authorization', 'bearer ' + bearer)
      .send(emailList);
    expect(res.statusCode).toBe(200);
  });

  test('get emails and check', async () => {
    const res = await request(admin)
      .get('/admin/email')
      .set('Authorization', 'bearer ' + bearer)
      .send();

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(expect.arrayContaining(emailList));
  });
});
