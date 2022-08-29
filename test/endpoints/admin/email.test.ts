import 'jest';
import request from 'supertest';

import { admin } from '../../../src/admin/app';
import { emailList } from './../../assets/email';
import { loginCredentials } from '../../assets/login';
import { dbConnection, dbTruncate } from '../../testDb';
import { EmailSubscription } from '../../../src/db/entity/EmailSubscription';
import { generateToken } from '../../../src/shared/services/generateToken';
import { constants } from '../../../src/admin/config/constants';
import { Connection } from 'typeorm';

describe('test admin email endpoints', () => {
  let connection: Connection;
  let bearer;
  beforeAll(async () => {
    bearer = generateToken(loginCredentials.correct.login, loginCredentials.correct.password, constants.AUTH_ENV);
    connection = await dbConnection();
  });

  afterAll(async () => {
    await dbTruncate(connection, EmailSubscription);
    await connection.close();
  });

  test('save emails', async () => {
    const res = await request(admin)
      .post('/admin/email')
      .set('Authorization', 'bearer ' + bearer)
      .send(emailList);
    expect(res.statusCode).toBe(200);

    const emailRepository = connection.getRepository(EmailSubscription);

    const emailRecords = await (await emailRepository.find({})).filter((anEmail) => emailList.includes(anEmail.email));
    const emails = emailRecords.map((anEmail) => anEmail.email);

    expect(emails).toEqual(expect.arrayContaining(emailList));

    await emailRepository.remove(emailRecords);
  });

  test('get emails and check', async () => {
    const emailRepository = connection.getRepository(EmailSubscription);

    const emailRecords = await emailRepository.save(
      emailList.map((anEmail) => {
        return {
          email: anEmail,
        };
      }),
    );

    const res = await request(admin)
      .get('/admin/email')
      .set('Authorization', 'bearer ' + bearer)
      .send();

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(expect.arrayContaining(emailList));

    await emailRepository.remove(emailRecords);
  });
});
