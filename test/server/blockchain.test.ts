import request from 'supertest';
import { server } from '../../src/server/app';
import { dbConnection } from '../testDb';
import { getRepository } from 'typeorm';
import { EmailUser } from '../../src/db/entity';
import { LoyaltyTaskModel, loyaltyTaskModel } from '../../src/db/models/loyaltyTaskModel';

describe('/api/blockchain Endpoint Tests', () => {
  let bearerToken;
  let loyaltyTasks;

  beforeAll(async () => {
    await dbConnection();

    const emailUserRepository = getRepository(EmailUser);
    const emailUser = await emailUserRepository.findOne({});

    const loginResponse = await request(server)
      .post('/api/entry/login/email')
      .send({
        email: emailUser?.email,
        password: 'securepassword1',
      })
      .set('Accept', 'application/json');

    loyaltyTasks = await loyaltyTaskModel.getAll();
    bearerToken = loginResponse['_body'].accessToken;
    console.log('bearerToken', bearerToken);
  });

  // it('Hold at least 1 custom ERC 20 token', async () => {
  //   const response = await request(server)
  //     .post(`/api/loyalty-tasks/${loyaltyTasks[4].id}/completed`)
  //     .send({
  //       wallet: '0xaE4C5792BA12c6dcDae6e072cDea92eBFf7616D0',
  //       reCaptchaToken: '',
  //     })
  //     .set('Authorization', `Bearer ${bearerToken}`);
  //   expect(response.body).toBe(true);
  // });

  it('Hold at least 1 custom ERC 721 token', async () => {
    const response = await request(server)
      .post(`/api/loyalty-tasks/${loyaltyTasks[5].id}/completed`)
      .send({
        wallet: '0xaE4C5792BA12c6dcDae6e072cDea92eBFf7616D0',
        reCaptchaToken: '',
      })
      .set('Authorization', `Bearer ${bearerToken}`);
    expect(response.body).toBe('true');
  });

  it('Make more than 1 transactions', async () => {
    const response = await request(server)
      .post(`/api/loyalty-tasks/${loyaltyTasks[6].id}/completed`)
      .send({
        wallet: '0xaE4C5792BA12c6dcDae6e072cDea92eBFf7616D0',
        reCaptchaToken: '',
      })
      .set('Authorization', `Bearer ${bearerToken}`);
    expect(response.body.success.status).toBe(true);
  });

  it('Hold more than 0.5 goerli eth', async () => {
    const response = await request(server)
      .post(`/api/loyalty-tasks/${loyaltyTasks[7].id}/completed`)
      .send({
        wallet: '0xaE4C5792BA12c6dcDae6e072cDea92eBFf7616D0',
        reCaptchaToken: '',
      })
      .set('Authorization', `Bearer ${bearerToken}`);
    expect(response.body.success.status).toBe(true);
  });
});
