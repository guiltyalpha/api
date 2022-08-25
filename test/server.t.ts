import 'jest';

import { getRepository, Connection, getManager } from 'typeorm';
import request from 'supertest';

import { initDBConnection } from '../src/db/initDBConnection';
import { generateS3Path } from '../src/server/services/generateS3Path';
import { subscribeEmail } from '../src/server/services/emailSubscription';
import { EmailSubscription } from '../src/db/entity/EmailSubscription';
import { entities } from '../src/db/entity';
import { generateToken } from '../src/shared/services/generateToken';

import { server } from '../src/server';
import { admin } from '../src/admin';

import { ProjectDescriptionType } from '../src/db/entity/Project';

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
    expect(
      typeof generateToken(process.env.ADMIN_LOGIN as string, process.env.ADMIN_REAL_PASSWORD as string, 'ADMIN'),
    ).toBe('string');
  });

  test('error token generate', async () => {
    function generateTokenError() {
      generateToken('hacker', 'qwe123', 'ADMIN');
    }

    expect(generateTokenError).toThrowError(new Error('Bad login or password'));
  });
});

describe('test server and admin api', () => {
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

  test('server api healthcheck', async () => {
    const res = await request(server).get('/healthcheck');

    expect(res.statusCode).toBe(200);
  });

  test('admin api healthcheck', async () => {
    const res = await request(admin).get('/healthcheck');

    expect(res.statusCode).toBe(200);
  });

  test('error get bearer', async () => {
    const res = await request(admin).post('/login').send({ login: 'some login', password: 'some password' });

    expect(res.statusCode).toBe(401);
  });

  let bearer;

  test('get bearer', async () => {
    const res = await request(admin)
      .post('/login')
      .send({ login: process.env.ADMIN_LOGIN, password: process.env.ADMIN_REAL_PASSWORD });

    expect(res.statusCode).toBe(200);
    expect(typeof res.body.token).toBe('string');

    bearer = res.body.token;
  });

  let projectId;

  const project = {
    accessType: 'FCFS',
    avatar: 'avatar.jpg',
    backgroundImage: 'background.jpg',
    creatorName: 'Satoshi Nakamoto',
    hardCap: 100000,
    maxAllocation: 1000,
    minAllocation: 100,
    previewImage: 'priview.jpg',
    projectAddress: '0x0E32d248abC41498cdbEFE2f0ddA500859cE14ba',
    projectCurrency: 'BUSD',
    projectDescription: [
      { type: ProjectDescriptionType.title, content: 'Test title' },
      {
        type: ProjectDescriptionType.text,
        content: 'Test text',
      },
      { type: ProjectDescriptionType.image, content: 'descriptionImage.jpg' },
      {
        type: ProjectDescriptionType.text,
        content: 'Test text after image',
      },
    ],
    projectEndAt: new Date('2022-03-20'),
    projectStartAt: new Date('2022-03-05'),
    projectName: 'New Bitcoin',
    projectType: 'IDO',
    shortDescription: 'Hello world',
    status: 'some status',
    subscribeEndAt: new Date('2022-03-05'),
    subscribeStartAt: new Date('2022-03-04'),
    tokenAddress: '0x0E32d248abC41498cdbEFE2f0ddA500859cE14ba',
    tokenSymbol: 'BTC',
    totalSupply: 21000000,
    vesting: 'test data',
    visible: true,
    media: {
      discord: 'discord',
      projectSite: 'www.project.site',
    },
    tierCondition: [],
  };

  test('create project', async () => {
    const res = await request(admin)
      .post('/admin/project')
      .set('Authorization', 'bearer ' + bearer)
      .send(project);

    expect(res.statusCode).toBe(200);
    expect(typeof res.body.id).toBe('number');

    projectId = res.body.id;
  });

  test('server api get projects', async () => {
    const res = await request(server).get('/api/project');

    expect(res.statusCode).toBe(200);
    expect(res.body.length).toBe(1);
  });

  test('server api get project', async () => {
    const res = await request(server).get('/api/project/' + projectId);

    expect(res.statusCode).toBe(200);
    expect(res.body.projectName).toBe('New Bitcoin');
  });

  const newName = 'Old Bitcoin';

  test('server api update project', async () => {
    project.projectName = newName;

    const res = await request(admin)
      .put('/admin/project/' + projectId)
      .set('Authorization', 'bearer ' + bearer)
      .send(project);

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
  });

  test('server api get project with new name', async () => {
    const res = await request(server).get('/api/project/' + projectId);

    expect(res.statusCode).toBe(200);
    expect(res.body.projectName).toBe(newName);
  });
});
