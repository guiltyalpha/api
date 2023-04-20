import { dbConnection, TestDb } from '../../testDb';
import { Investor } from '../../../src/db/entity';
import { server } from '../../../src/server/app';
import request from 'supertest';
import { testWallet } from '../../assets/authToken';
import { sign } from 'jsonwebtoken';
import { constants } from '../../../src/server/config/constants';
import { getConfig } from '../../../src/server/config';

describe('test server network endpoint', () => {
  let connection;
  let db: TestDb;
  beforeAll(async () => {
    connection = await dbConnection();
    db = new TestDb(connection);
    const investorIds: number[] = await db.findAllIds(Investor);
    await db.deleteByIds(Investor, investorIds);
  });

  afterAll(async () => {
    await connection.close();
  });
  test('investor username update endpoint', async () => {
    const { APP_SECRET } = getConfig();
    const investor = await db.save<Investor>(Investor, {
      wallet: testWallet,
      username: 'testUsername',
    });
    const investorToken = sign({ investorId: investor.id }, APP_SECRET, { expiresIn: constants.jwt.accessExpiresIn });

    const resValid = await request(server)
      .put(`/api/investor`)
      .set('Authorization', `bearer' ` + investorToken)
      .send({
        username: 'test_test',
      });
    expect(resValid.statusCode).toBe(200);

    const resIncorrectLength = await request(server)
      .put(`/api/investor`)
      .set('Authorization', `bearer' ` + investorToken)
      .send({
        username: '1234567890abcdefghij12345',
      });
    expect(resIncorrectLength.statusCode).toBe(400);

    const resIncorrectSymbol = await request(server)
      .put(`/api/investor`)
      .set('Authorization', `bearer' ` + investorToken)
      .send({
        username: 'test&',
      });
    expect(resIncorrectSymbol.statusCode).toBe(400);
  });
});
