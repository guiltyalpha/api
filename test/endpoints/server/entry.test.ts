import 'jest';
import request from 'supertest';

import { server } from '../../../src/server/app';
import { EmailUser } from '../../../src/db/entity/EmailUser';
import { emailUserBody } from '../../assets/emailUser';

import { dbConnection, dbTruncate } from '../../testDb';

jest.mock('../../../src/shared/services/apis/sendGridApiService.ts', () => {
  return {
    sendGridApiService: {
      sendToken(to: string, token: string) {
        return `message to ${to} with ${token}`;
      },
    },
  };
});

describe('test email registration endpoint (/api/entry/registration) ', () => {
  let connection;
  beforeAll(async () => {
    connection = await dbConnection();
  });

  afterAll(async () => {
    await dbTruncate(connection, EmailUser);
    await connection.close();
  });

  test('Create user with email', async () => {
    const res = await request(server)
      .post(`/api/entry/registration-email`)
      .send(emailUserBody)
      .set('Accept', 'application/json');

    expect(res.statusCode).toBe(200);
    expect(res.body.email).toBe(emailUserBody.email);
  });

  test('Create user with not unique email', async () => {
    const res = await request(server)
      .post(`/api/entry/registration-email`)
      .send(emailUserBody)
      .set('Accept', 'application/json');

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe('user with this email already exist');
  });
});
