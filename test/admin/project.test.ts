import 'jest';
import request from 'supertest';
import { admin } from '../../src/admin/app';
import { loginCredentials } from '../assets/login';
import { createProjectWithWhitelist, updateProjectfields } from '../assets/project';

import { dbClear, dbConnection } from '../testDb';

describe('test server functions', () => {
  let connection;
  beforeAll(async () => {
    connection = await dbConnection();

    await dbClear(connection);
  });

  afterAll(async () => {
    await connection.close();
  });

  let bearer, projectId;

  test("get bearer for project's endpoint", async () => {
    const res = await request(admin).post('/login').send(loginCredentials.correct);

    expect(res.statusCode).toBe(200);
    expect(typeof res.body.token).toBe('string');

    bearer = res.body.token;
  });

  test('create project with whitelist', async () => {
    const res = await request(admin)
      .post('/admin/project')
      .set('Authorization', 'bearer ' + bearer)
      .send(createProjectWithWhitelist);

    expect(res.statusCode).toBe(200);
    expect(typeof res.body.id).toBe('number');

    projectId = res.body.id;
  });

  test('update project with whitelist by projectId', async () => {
    console.log({ ...createProjectWithWhitelist, ...updateProjectfields });
    const res = await request(admin)
      .put(`/admin/project/${projectId}`)
      .set('Authorization', 'bearer ' + bearer)
      .send({ ...createProjectWithWhitelist, ...updateProjectfields });

    expect(res.statusCode).toBe(200);
  });

  test('get project with whitelist by projectId', async () => {
    const res = await request(admin)
      .get(`/admin/project/${projectId}`)
      .set('Authorization', 'bearer ' + bearer);

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(expect.objectContaining(updateProjectfields));
  });

  test('delete project with whitelist', async () => {
    const res = await request(admin)
      .delete(`/admin/project/${projectId}`)
      .set('Authorization', 'bearer ' + bearer);

    expect(res.statusCode).toBe(200);
  });
});
