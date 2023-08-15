import request from 'supertest';
import { server } from '../../src/server/app';
import { dbConnection, dbTruncateAll } from '../testDb';
import { populateLoyaltyProject } from '../population/loyalty-project';
import * as bcrypt from 'bcrypt';
import { getRepository } from 'typeorm';
import { EmailUser } from '../../src/db/entity';
import { encrypt } from '../../src/db/helpers';

describe('User Endpoint Tests', () => {
  let connection;
  let bearerToken;
  beforeAll(async () => {
    connection = await dbConnection();

    const emailUserRepository = getRepository(EmailUser);
    const emailUser = await emailUserRepository.findOne({});

    const loginResponse = await request(server)
      .post('/api/entry/login/email')
      .send({
        email: emailUser?.email,
        password: 'securepassword1',
      })
      .set('Accept', 'application/json');

    bearerToken = loginResponse['_body'].accessToken;
  });

  it('should get a user by ID', async () => {
    const response = await request(server).get(`/api/token`).set('Authorization', `Bearer ${bearerToken}`);
    expect(response.status).toBe(200);
  });
});
