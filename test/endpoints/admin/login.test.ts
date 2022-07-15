import 'jest';
import request from 'supertest';

import { admin } from '../../../src/admin/app';
import { loginCredentials } from '../../assets/login';

describe('test login endpoint', () => {
  test('correct login data', async () => {
    const res = await request(admin).post('/login').send(loginCredentials.correct);

    expect(res.statusCode).toBe(200);
    expect(typeof res.body.token).toBe('string');
  });

  test('wrong login data', async () => {
    const res = await request(admin).post('/login').send(loginCredentials.wrong);

    expect(res.statusCode).toBe(401);
  });
});
