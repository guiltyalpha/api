import 'jest';
import request from 'supertest';

import { admin } from '../../../src/admin/app';
import { Project } from '../../../src/db/entity/Project';
import { loginCredentials } from '../../assets/login';
import {
  AssetProjectType,
  createProject,
  createSocialTaskForWhitelistedProject,
  updateSocialTaskForWhitelistedProject,
} from '../../assets/project';

import { dbClear, dbConnection } from '../../testDb';

describe('test admin socialTask endpoints', () => {
  const removeProjectIds: number[] = [];
  let connection, bearer, projectId, socialTaskId;

  beforeAll(async () => {
    connection = await dbConnection();
  });

  afterAll(async () => {
    await dbClear(connection, Project, 'id', removeProjectIds);
    await connection.close();
  });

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
      .send(createProject(AssetProjectType.whitelistOpen));

    expect(projectResponse.statusCode).toBe(200);
    expect(typeof projectResponse.body.id).toBe('number');

    projectId = projectResponse.body.id;
    removeProjectIds.push(projectId);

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
