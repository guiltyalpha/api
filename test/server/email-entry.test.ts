import 'jest';
import request from 'supertest';
import mockAxios from 'jest-mock-axios';
import { server } from '../../src/server/app';
import { EmailUser } from '../../src/db/entity/EmailUser';
import { dbConnection } from '../testDb';
import axios from 'axios';
import { emailUserModel } from '../../src/db/models/emailUserModel';

jest.mock('../../src/server/services/apis/sendGridApiService.ts', () => {
  return {
    sendGridApiService: {
      sendToken(to: string, token: string) {
        return `message to ${to} with ${token}`;
      },
    },
  };
});

jest.mock('../../src/server/services/referral/referralProfile', () => {
  return {
    validateReferralCode(code: string) {
      return true;
    },
  };
});

const emailUserBody = [
  {
    email: 'talantbekov123@gmail.com',
    password: 'password',
    referralCode: '',
    redirect: '',
  },
  {
    email: 'kairatbish@gmail.com',
    password: 'password',
    referralCode: '',
    redirect: '',
  },
  {
    email: 'talantbekov123@gmail.com',
    password: 'password',
    referralCode: '',
    redirect: '',
  },
];

describe('test email registration endpoint', () => {
  let connection;
  beforeAll(async () => {
    connection = await dbConnection();
    await emailUserModel.deleteAll();
  });

  it('Create user with email', async () => {
    const res = await request(server)
      .post(`/api/entry/registration/email`)
      .send(emailUserBody[0])
      .set('Accept', 'application/json');

    expect(res.statusCode).toBe(200);
  });

  test('Create user with email', async () => {
    const res = await request(server)
      .post(`/api/entry/registration/email`)
      .send(emailUserBody[1])
      .set('Accept', 'application/json');

    expect(res.statusCode).toBe(200);
  });

  // Duplicate user test should be created, but server logic is not working
});
