import 'jest';
import request from 'supertest';

import { admin } from '../../../../src/admin/app';
import { calculatedDecimals, createDecimals } from '../../../assets/decimals';
import { loginCredentials } from '../../../assets/login';

describe('test admin decimals endpoints', () => {
  let bearer;
  test('get bearer for decimals endpoints', async () => {
    const res = await request(admin).post('/login').send(loginCredentials.correct);

    expect(res.statusCode).toBe(200);
    expect(typeof res.body.token).toBe('string');

    bearer = res.body.token;
  });

  test('calculate decimals and exchange rate', async () => {
    const res = await request(admin)
      .post('/admin/generate-decimals')
      .set('Authorization', 'bearer ' + bearer)
      .send(createDecimals);

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(calculatedDecimals);
  });
});
