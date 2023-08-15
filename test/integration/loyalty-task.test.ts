import request from 'supertest';
import { server } from '../../src/server/app';
import { dbConnection, dbTruncateAll } from '../testDb';
import { populateLoyaltyProject } from '../population/loyalty-project';

describe('User Endpoint Tests', () => {
  let connection;
  let bearerToken;
  beforeAll(async () => {
    connection = await dbConnection();

    const loginResponse = await request(server)
      .post('/api/entry/login/email')
      .send({
        email: 'testuser1@example.com',
        password: 'securepassword1',
      })
      .set('Accept', 'application/json');

    bearerToken = loginResponse['_body'].accessToken;
  });

  it('should get a user by ID', async () => {
    const response = await request(server)
      .get(`/loyalty-tasks/onboarding`)
      .set('Authorization', `Bearer ${bearerToken}`);

    expect(response).toBe(200);
  });
});
