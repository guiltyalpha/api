import 'jest';
import request from 'supertest';

import { admin } from '../../src/admin/app';
import { Project } from '../../src/db/entity/Project';
import { createHeroSection, updateHeroSection } from '../assets/heroSection';
import { loginCredentials } from '../assets/login';
import {
  createProjectWithWhitelist,
  createSocialTaskForWhitelistedProject,
  updateSocialTaskForWhitelistedProject,
} from '../assets/project';

import { dbClear, dbConnection } from '../testDb';

describe('test admin heroSection endpoints', () => {
  const removeProjectIds: number[] = [];
  let connection, bearer, firstProjectId, secondProjectId, firstHeroSectionId, secondHeroSectionId;

  beforeAll(async () => {
    connection = await dbConnection();
  });

  afterAll(async () => {
    jest.setTimeout(10000);
    await dbClear(connection, Project, removeProjectIds);
    await connection.close();
  });

  test("get bearer for project's endpoint", async () => {
    const res = await request(admin).post('/login').send(loginCredentials.correct);

    expect(res.statusCode).toBe(200);
    expect(typeof res.body.token).toBe('string');

    bearer = res.body.token;
  });

  test('create two projects with whitelist and two hero sections', async () => {
    jest.setTimeout(100000);
    const firstProjectResponse = await request(admin)
      .post('/admin/project')
      .set('Authorization', 'bearer ' + bearer)
      .send(createProjectWithWhitelist());

    expect(firstProjectResponse.statusCode).toBe(200);
    expect(typeof firstProjectResponse.body.id).toBe('number');

    firstProjectId = firstProjectResponse.body.id;
    removeProjectIds.push(firstProjectId);

    const secondProjectResponse = await request(admin)
      .post('/admin/project')
      .set('Authorization', 'bearer ' + bearer)
      .send(createProjectWithWhitelist());

    expect(secondProjectResponse.statusCode).toBe(200);
    expect(typeof secondProjectResponse.body.id).toBe('number');

    secondProjectId = secondProjectResponse.body.id;
    removeProjectIds.push(secondProjectId);

    const firstHeroSectionResponse = await request(admin)
      .post(`/admin/main`)
      .set('Authorization', 'bearer ' + bearer)
      .send(createHeroSection(firstProjectId));

    expect(firstHeroSectionResponse.statusCode).toBe(200);
    expect(typeof firstHeroSectionResponse.body.id).toBe('number');

    firstHeroSectionId = firstHeroSectionResponse.body.id;

    const secondHeroSectionResponse = await request(admin)
      .post(`/admin/main`)
      .set('Authorization', 'bearer ' + bearer)
      .send(createHeroSection(secondProjectId));

    expect(secondHeroSectionResponse.statusCode).toBe(200);
    expect(typeof secondHeroSectionResponse.body.id).toBe('number');

    secondHeroSectionId = secondHeroSectionResponse.body.id;
  });

  // test('update firstHeroSection and secondHeroSection', async () => {
  //   const updatedFirstHeroSectionResponse = await request(admin)
  //     .put(`/admin/main/${firstHeroSectionId}`)
  //     .set('Authorization', 'bearer ' + bearer)
  //     .send(updateHeroSection(1));

  //   expect(updatedFirstHeroSectionResponse.statusCode).toBe(200);
  // });

  // test('get project with socialtasks by projectId', async () => {
  //   const res = await request(admin)
  //     .get(`/admin/main/`)
  //     .set('Authorization', 'bearer ' + bearer);

  //   expect(res.statusCode).toBe(200);
  //   expect(res.body[0]).toEqual(expect.objectContaining(updateHeroSection(1)));
  // });

  test('delete project with whitelist', async () => {
    const firstDeleteResponse = await request(admin)
      .delete(`/admin/main/${firstHeroSectionId}`)
      .set('Authorization', 'bearer ' + bearer);

    expect(firstDeleteResponse.statusCode).toBe(200);

    const secondDeleteResponse = await request(admin)
      .delete(`/admin/main/${secondHeroSectionId}`)
      .set('Authorization', 'bearer ' + bearer);

    expect(secondDeleteResponse.statusCode).toBe(200);
  });
});
