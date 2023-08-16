import request from 'supertest';
import { server } from '../../src/server/app';
import { dbConnection, dbTruncateAll } from '../testDb';
import { populateLoyaltyProject } from '../population/loyalty-project';
import { getRepository } from 'typeorm';
import { EmailUser } from '../../src/db/entity';

describe('/api/loyalty-tasks/onboarding Endpoint Tests', () => {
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

  it('onboarding tasks should get status 200', async () => {
    const response = await request(server)
      .get(`/api/loyalty-tasks/onboarding`)
      .set('Authorization', `Bearer ${bearerToken}`);
    expect(response.status).toBe(200);

    expect(Array.isArray(response.body)).toBe(true); // Ensure response is an array

    // Check each task in the response
    response.body.forEach((task) => {
      expect(task).toHaveProperty('id');
      expect(task).toHaveProperty('title');
      expect(task).toHaveProperty('points');
      expect(task).toHaveProperty('startAt');
      expect(task).toHaveProperty('endAt');
      expect(task).toHaveProperty('type');
      expect(task).toHaveProperty('sortOrder');
      expect(task).toHaveProperty('required');
      expect(task).toHaveProperty('isOnboardingTask');
      expect(task).toHaveProperty('body');
      expect(task.body).toHaveProperty('isOnboardingTask');
      expect(task).toHaveProperty('status');
    });
  });
});
