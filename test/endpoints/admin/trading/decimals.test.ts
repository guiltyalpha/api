import 'jest';
import request from 'supertest';

import { admin } from '../../../../src/admin/app';
import { constants } from '../../../../src/admin/config/constants';
import { generateToken } from '../../../../src/shared/services/generateToken';
import { calculatedDecimals, createDecimals } from '../../../assets/decimals';
import { loginCredentials } from '../../../assets/login';

describe('test admin decimals endpoints', () => {
  let bearer;
  beforeAll(async () => {
    bearer = generateToken(loginCredentials.correct.login, loginCredentials.correct.password, constants.AUTH_ENV);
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
