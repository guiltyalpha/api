import 'jest';
import request from 'supertest';

import { server } from '../../../src/server/app';
import { EmailUser } from '../../../src/db/entity/EmailUser';
import { emailUserBody } from '../../assets/emailUser';

import { dbConnection, dbTruncate } from '../../testDb';

jest.mock('../../../src/server/services/apis/sendGridApiService.ts', () => {
  return {
    sendGridApiService: {
      sendToken(to: string, token: string) {
        return `message to ${to} with ${token}`;
      },
    },
  };
});

jest.mock('../../../src/shared/services/apis/twilioApiService.ts', () => {
  return {
    TwilioApiService: {
      sendToken(phoneNumber: string) {
        return { success: true };
      },
      fetchVerified(phoneNumber: string, code: string) {
        return {
          status: 'approved',
          valid: true,
        };
      },
    },
  };
});

describe('test email/phone registration endpoint', () => {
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
  });

  test('Create user with not unique email', async () => {
    const res = await request(server)
      .post(`/api/entry/registration-email`)
      .send(emailUserBody)
      .set('Accept', 'application/json');

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe('user already exist');
  });

  test('Create user with phone', async () => {
    const res = await request(server)
      .post(`/api/entry/registration-phone`)
      .send({
        'phone': '+996557996009',
        'password': 'someRandom'
      })
      .set('Accept', 'application/json');

    expect(res.statusCode).toBe(200);
  });

  test('Create user with not unique phone', async () => {
    const res = await request(server)
      .post(`/api/entry/registration-phone`)
      .send({
        'phone': '+996557996009',
        'password': 'someRandom'
      })
      .set('Accept', 'application/json');

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe('user already exist');
  });
});
