import request from 'supertest';
import { server } from '../../src/server/app';
import { dbConnection, dbTruncateAll } from '../testDb';
import { populateLoyaltyProject } from '../population/loyalty-project';
import { getRepository } from 'typeorm';
import { EmailUser } from '../../src/db/entity';
import { admin } from '../../src/admin/app';
import { loyaltyProjectModel, partnerProjectModel } from '../../src/db/models';
import { loyaltyProject } from '../../src/server/routes/loyalty/loyaltyProjects';

const loginCredentials = {
  login: process.env.ADMIN_LOGIN,
  password: process.env.ADMIN_PASSWORD,
};

describe('/admin/partner-project/ Endpoint Tests', () => {
  let connection;
  let bearerToken;
  beforeAll(async () => {
    connection = await dbConnection();

    const loginResponse = await request(admin).post('/login').send(loginCredentials).set('Accept', 'application/json');

    bearerToken = loginResponse['_body'].token;
    console.log('bearerToken', bearerToken);
  });

  it('GET loyalty project admin', async () => {
    const loyaltyProjects = await loyaltyProjectModel.getAll();

    const response = await request(admin)
      .get(`/admin/loyalty-project/${loyaltyProjects[0].id}`)
      .set('Authorization', `Bearer ${bearerToken}`);

    expect(response.status).toBe(200);

    expect(response.body).toHaveProperty('linkTitle');
    expect(response.body).toHaveProperty('title');
    expect(response.body).toHaveProperty('projectName');
    expect(response.body).toHaveProperty('backgroundImage');
    expect(response.body).toHaveProperty('previewImage');
    expect(response.body).toHaveProperty('description');
    expect(response.body).toHaveProperty('socialDescription');
    expect(response.body).toHaveProperty('sortOrder');
  });

  it('PUT loyalty project admin', async () => {
    const loyaltyProjects = await loyaltyProjectModel.getAll();

    const response = await request(admin)
      .put(`/admin/loyalty-project/${loyaltyProjects[0].id}`)
      .send({
        minTokenAmount: 200,
        projectType: 'luckyDraw',
        threshold: 30,
        eligibleUsersCount: 3,
      })
      .set('Authorization', `Bearer ${bearerToken}`);

    expect(response.status).toBe(200);

    expect(response.body).toHaveProperty('success');
    expect(response.body).toHaveProperty('message');
    expect(response.body.success).toBe(true);
  });
});
