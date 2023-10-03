import request from 'supertest';
import { server } from '../../src/server/app';
import { dbConnection } from '../testDb';
import { getRepository } from 'typeorm';
import { EmailUser } from '../../src/db/entity';
import { loyaltyTaskModel } from '../../src/db/models/loyaltyTaskModel';

describe('/api/loyalty-tasks/onboarding Endpoint Tests', () => {
  let bearerToken;
  let loyaltyTasks;
  beforeAll(async () => {
    await dbConnection();

    const emailUserRepository = getRepository(EmailUser);
    const emailUser = await emailUserRepository.findOne({});
    loyaltyTasks = await loyaltyTaskModel.getAll();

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

  it('should be return status = false, required tasks are not completed ', async () => {
    const response = await request(server)
      .post(`/api/loyalty-tasks/${loyaltyTasks[0].id}/completed`)
      .send({
        reCaptchaToken: '',
      })
      .set('Authorization', `Bearer ${bearerToken}`);
    expect(response.body.success.status).toBe(false);
  });

  /* ========== REQUIRED TASK ==========*/

  it('should return status = true, complete required task', async () => {
    console.log(loyaltyTasks[1]);
    const response = await request(server)
      .post(`/api/loyalty-tasks/${loyaltyTasks[1].id}/completed`)
      .send({
        reCaptchaToken: '',
      })
      .set('Authorization', `Bearer ${bearerToken}`);

    console.log(response.body);
    expect(response.body.success.status).toBe(true);
  });

  /* ========== ON CHAIN TASKS ==========*/

  it('Hold at least 1 custom ERC 721 token', async () => {
    const response = await request(server)
      .post(`/api/loyalty-tasks/${loyaltyTasks[5].id}/completed`)
      .send({
        reCaptchaToken: '',
      })
      .set('Authorization', `Bearer ${bearerToken}`);
    expect(response.body.success.status).toBe(true);
  });

  it('Hold at least 1 custom ERC 20 token', async () => {
    const response = await request(server)
      .post(`/api/loyalty-tasks/${loyaltyTasks[6].id}/completed`)
      .send({
        reCaptchaToken: '',
      })
      .set('Authorization', `Bearer ${bearerToken}`);
    expect(response.body.success.status).toBe(true);
  });

  it('Make more than 1 transactions', async () => {
    const response = await request(server)
      .post(`/api/loyalty-tasks/${loyaltyTasks[7].id}/completed`)
      .send({
        reCaptchaToken: '',
      })
      .set('Authorization', `Bearer ${bearerToken}`);
    expect(response.body.success.status).toBe(true);
  });

  it('Hold more than 0.5 goerli eth', async () => {
    const response = await request(server)
      .post(`/api/loyalty-tasks/${loyaltyTasks[8].id}/completed`)
      .send({
        reCaptchaToken: '',
      })
      .set('Authorization', `Bearer ${bearerToken}`);
    expect(response.body.success.status).toBe(true);
  });

  /* ============================== */

  it('should return status = true, all required tasks are completed ', async () => {
    const response = await request(server)
      .post(`/api/loyalty-tasks/${loyaltyTasks[0].id}/completed`)
      .send({
        reCaptchaToken: '',
      })
      .set('Authorization', `Bearer ${bearerToken}`);
    expect(response.body.success.status).toBe(true);
  });
});
