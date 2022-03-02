import 'jest';

import { getRepository, Connection, getManager } from 'typeorm';

import { initDBConnection } from '../src/db/initDBConnection';
import { generateS3Path } from '../src/server/services/generateS3Path';
import { subscribeEmail } from '../src/server/services/emailSubscription';
import { EmailSubscription } from '../src/db/entity/EmailSubscription';
import { entities } from '../src/db/entity';
import { generateToken } from '../src/admin/services/generateToken';

let connection: Connection;

const clearDb = async () => {
  for (const entity of entities) {
    await connection.query(`TRUNCATE TABLE ${getManager().getRepository(entity.name).metadata.tableName} CASCADE;`);
  }
};

describe('test server functions', () => {
  beforeAll(async () => {
    connection = await initDBConnection({
      database: 'test',
      host: 'localhost',
      password: 'test',
      username: 'test',
      port: 8432,
    });

    await clearDb();
  });

  afterAll(async () => {
    await connection.close();
  });

  test('generated s3 path is valid', () => {
    const fileName = 'testName';

    const realS3Path = 'https://' + process.env.S3_BUCKET + '.s3.amazonaws.com/' + fileName;

    expect(generateS3Path(fileName)).toBe(realS3Path);
  });

  test('email from subscription is saved in DB once', async () => {
    const emailForSubscribing = 'email@gmail.com';

    await subscribeEmail({ email: emailForSubscribing });

    const res = await getRepository(EmailSubscription).find({
      where: {
        email: emailForSubscribing,
      },
    });

    expect(res.length).toBe(1);
    expect(res[0].email).toBe(emailForSubscribing);

    await subscribeEmail({ email: emailForSubscribing });

    const res2 = await getRepository(EmailSubscription).find({
      where: {
        email: emailForSubscribing,
      },
    });

    expect(res2.length).toBe(1);
    expect(res2[0].email).toBe(emailForSubscribing);
  });
});

describe('test admin api', () => {
  test('successful token generate', async () => {
    expect(typeof generateToken(process.env.ADMIN_LOGIN as string, process.env.ADMIN_REAL_PASSWORD as string)).toBe(
      'string',
    );
  });

  test('error token generate', async () => {
    function generateTokenError() {
      generateToken('hacker', 'qwe123');
    }

    expect(generateTokenError).toThrowError(new Error('Bad login or password'));
  });
});
