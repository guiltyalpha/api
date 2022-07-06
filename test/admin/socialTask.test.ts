import 'jest';
import request from 'supertest';
import { admin } from '../../src/admin/app';
import { loginCredentials } from '../assets/login';
import {
  createProjectWithWhitelist,
  createSocialTaskForWhitelistedProject,
  updateProjectFields,
  updateSocialTaskForWhitelistedProject,
} from '../assets/project';

import { dbClear, dbConnection } from '../testDb';

describe('test admin socialTask endpoints', () => {
  let connection;
  beforeAll(async () => {
    jest.setTimeout(10000);
    connection = await dbConnection();
    await dbClear(connection);
  });

  afterAll(async () => {
    jest.setTimeout(10000);
    await dbClear(connection);
    await connection.close();
  });

  let bearer, projectId, socialTaskId;

  test("get bearer for project's endpoint", async () => {
    const res = await request(admin).post('/login').send(loginCredentials.correct);

    expect(res.statusCode).toBe(200);
    expect(typeof res.body.token).toBe('string');

    bearer = res.body.token;
  });

  test('create project with whitelist and one socialTask', async () => {
    const projectResponse = await request(admin)
      .post('/admin/project')
      .set('Authorization', 'bearer ' + bearer)
      .send(createProjectWithWhitelist);

    expect(projectResponse.statusCode).toBe(200);
    expect(typeof projectResponse.body.id).toBe('number');

    projectId = projectResponse.body.id;

    const socialTaskResponse = await request(admin)
      .post(`/admin/project/${projectId}/socialtask`)
      .set('Authorization', 'bearer ' + bearer)
      .send(createSocialTaskForWhitelistedProject);

    expect(socialTaskResponse.statusCode).toBe(200);
    expect(typeof socialTaskResponse.body.id).toBe('number');

    socialTaskId = socialTaskResponse.body.id;
  });

  test('update socialTask by socialTaskId', async () => {
    const res = await request(admin)
      .put(`/admin/project/${projectId}/socialtask/${socialTaskId}`)
      .set('Authorization', 'bearer ' + bearer)
      .send(updateSocialTaskForWhitelistedProject);

    expect(res.statusCode).toBe(200);
  });

  test('get project with socialtasks by projectId', async () => {
    const res = await request(admin)
      .get(`/admin/project/${projectId}/socialtask`)
      .set('Authorization', 'bearer ' + bearer);

    expect(res.statusCode).toBe(200);
    expect(res.body[2]).toEqual(expect.objectContaining(updateSocialTaskForWhitelistedProject));
  });

  test('delete project with whitelist', async () => {
    const res = await request(admin)
      .delete(`/admin/project/${projectId}`)
      .set('Authorization', 'bearer ' + bearer);

    expect(res.statusCode).toBe(200);
  });
});
