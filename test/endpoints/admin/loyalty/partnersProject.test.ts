import { dbClear, dbConnection, TestDb } from '../../../testDb';
import { generateToken } from '../../../../src/shared/services/generateToken';
import { loginCredentials } from '../../../assets/login';
import { constants } from '../../../../src/admin/config/constants';
import { Partner, PartnerProject } from '../../../../src/db/entity';
import { createPartner } from '../../../assets/partner';
import { admin } from '../../../../src/admin/app';
import request from 'supertest';

describe('test admin partners project endpoints', () => {
  let connection, bearer;
  let db: TestDb;
  beforeAll(async () => {
    bearer = generateToken(loginCredentials.correct.login, loginCredentials.correct.password, constants.AUTH_ENV);
    connection = await dbConnection();
    db = new TestDb(connection);
  });

  afterAll(async () => {
    await dbClear(connection, PartnerProject, 'id', [1]);
    await connection.close();
  });
  test('update Partners Project', async () => {
    const savedPartnersProject = await db.save<PartnerProject>(PartnerProject, {
      name: 'test',
      logo: 'test.jpeg',
      verificationIcon: true,
    });

    const res = await request(admin)
      .put(`/admin/partner-project/${savedPartnersProject.id}`)
      .set('Authorization', 'bearer ' + bearer)
      .send({
        logo: 'test.png',
      });

    const updatedProject = await db.findOneById<PartnerProject>(PartnerProject, savedPartnersProject.id);

    expect(res.statusCode).toBe(200);
    expect(updatedProject.logo).toBe('test.png');
  });
});
