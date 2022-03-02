import 'jest';

import { initDBConnection } from '../src/db/initDBConnection';
import { generateS3Path } from '../src/server/services/generateS3Path';
import { subscribeEmail } from '../src/server/services/emailSubscription';
import { getRepository, Connection } from 'typeorm';
import { EmailSubscription } from '../src/db/entity/EmailSubscription';
import { entities } from '../src/db/entity';

let connection: Connection;

const clearDb = async () => {
  try {
    for (const entity of entities) {
      console.log(JSON.stringify(entity));
      await connection.query(`TRUNCATE TABLE ${entity.name} CASCADE;`);
    }
  } catch (error) {
    // throw new Err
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

  // test('email from subscription is saved in DB', async () => {
  //   const emailForSubscribing = 'email@gmail.com';

  //   await subscribeEmail({ email: emailForSubscribing });

  //   const res = await getRepository(EmailSubscription).find({
  //     where: {
  //       email: emailForSubscribing,
  //     },
  //   });

  //   expect(res.length).toBe(1);
  //   expect(res[0].email).toBe(emailForSubscribing);
  // });
});
