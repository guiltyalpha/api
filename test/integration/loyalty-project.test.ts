import request from 'supertest';
import { server } from '../../src/server/app';
import { dbConnection, dbTruncateAll } from '../testDb';
import { populateLoyaltyProject } from '../population/loyalty-project';
import { getRepository } from 'typeorm';
import { EmailUser } from '../../src/db/entity';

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
    const response = await request(server).get(`/api/loyalty-projects`).set('Authorization', `Bearer ${bearerToken}`);
    expect(response.status).toBe(200);
  });

  it('loaylty project investor', async () => {
    const response = await request(server)
      .get(`/api/loyalty-project/heroes-battle-arena`)
      .set('Authorization', `Bearer ${bearerToken}`);
    expect(response.status).toBe(200);
  });

  it('loaylty project investor', async () => {
    const response = await request(server)
      .get(`/api/loyalty-project/link-title-1/investor`)
      .set('Authorization', `Bearer ${bearerToken}`);
    expect(response.status).toBe(200);
  });

  it('loaylty project scoreboard', async () => {
    const response = await request(server)
      .get(`/api/loyalty-project/link-title-1/scoreboard?page=1&pageSize=50`)
      .set('Authorization', `Bearer ${bearerToken}`);
    expect(response.status).toBe(200);
  });
});
