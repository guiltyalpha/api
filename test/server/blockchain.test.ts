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

  it('Make more than 5 transactions', async () => {
    const response = await request(server)
      .post(`/api/loyalty-tasks/${loyaltyTasks[6].id}/completed`)
      .send({
        wallet: '0xaE4C5792BA12c6dcDae6e072cDea92eBFf7616D0',
      })
      .set('Authorization', `Bearer ${bearerToken}`);

    console.log('-xxxxxxxxxxxxxxx');
    console.log('response', response.body);
    expect(response.body.response.status).toBe(true);
  });
});
