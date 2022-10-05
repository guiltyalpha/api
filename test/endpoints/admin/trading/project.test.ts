import { TestDb } from '../../../testDb';
import 'jest';
import request from 'supertest';
import { Connection } from 'typeorm';
import { admin } from '../../../../src/admin/app';
import { generateToken } from '../../../../src/shared/services/generateToken';
import { Project, SocialTask } from '../../../../src/db/entity';
import { loginCredentials } from '../../../assets/login';
import {
  AssetProjectType,
  createProject,
  failedCreateProject,
  saveProject,
  updateProjectFields,
} from '../../../assets/project';
import { constants } from '../../../../src/admin/config/constants';

import { dbClear, dbConnection } from '../../../testDb';

describe('test admin project endpoints', () => {
  const removeProjectIds: number[] = [];
  let connection: Connection;
  let db: TestDb;
  let bearer;

  beforeAll(async () => {
    bearer = generateToken(loginCredentials.correct.login, loginCredentials.correct.password, constants.AUTH_ENV);
    connection = await dbConnection();
    db = new TestDb(connection);
  });

  afterAll(async () => {
    await dbClear(connection, Project, 'id', removeProjectIds);
    await connection.close();
  });

  test('create project with whitelist', async () => {
    const res = await request(admin)
      .post('/admin/project')
      .set('Authorization', 'bearer ' + bearer)
      .send(createProject(AssetProjectType.whitelistOpen));

    expect(res.statusCode).toBe(200);

    removeProjectIds.push(res.body.id);
    const project = await db.findOneById<Project>(Project, res.body.id);
    expect(project.id).toBe(res.body.id);
    const socialTask = await db.findByCondition<SocialTask>(SocialTask, {
      where: {
        projectId: project.id,
      },
    });
    expect(socialTask.length).toBeGreaterThanOrEqual(1);
    await db.deleteById(Project, project.id);
  });

  test('update project with whitelist by projectId', async () => {
    const savedProject = await db.save<Project>(Project, createProject(AssetProjectType.active));
    removeProjectIds.push(savedProject.id);
    const res = await request(admin)
      .put(`/admin/project/${savedProject.id}`)
      .set('Authorization', 'bearer ' + bearer)
      .send(updateProjectFields);

    expect(res.statusCode).toBe(200);
    const updatedProject = await db.findOneById<Project>(Project, savedProject.id);
    expect(updatedProject).toEqual(expect.objectContaining(updateProjectFields));
    await db.deleteById(Project, savedProject.id);
  });

  test('get project with whitelist by projectId', async () => {
    const savedProject = await db.save<Project>(Project, createProject(AssetProjectType.active));
    removeProjectIds.push(savedProject.id);
    const res = await request(admin)
      .get(`/admin/project/${savedProject.id}`)
      .set('Authorization', 'bearer ' + bearer);

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(
      expect.objectContaining(saveProject(AssetProjectType.active, savedProject.id, savedProject.linkTitle)),
    );
    await db.deleteById(Project, savedProject.id);
  });

  test('delete project with whitelist', async () => {
    const savedProject = await db.save<Project>(Project, createProject(AssetProjectType.active));
    removeProjectIds.push(savedProject.id);

    const res = await request(admin)
      .delete(`/admin/project/${savedProject.id}`)
      .set('Authorization', 'bearer ' + bearer);

    expect(res.statusCode).toBe(200);

    const project = await db.findOneById<Project>(Project, savedProject.id);
    expect(project.deletedAt).not.toBe(null);
  });

  test('create project with failed validating', async () => {
    const res = await request(admin)
      .post('/admin/project')
      .set('Authorization', 'bearer ' + bearer)
      .send(failedCreateProject());

    expect(res.statusCode).toBe(400);
  });

  test('update network by failed projectId', async () => {
    const res = await request(admin)
      .put(`/admin/project/0`)
      .set('Authorization', 'bearer ' + bearer)
      .send();

    expect(res.statusCode).toBe(400);
  });

  test('delete network by failed projectId', async () => {
    const res = await request(admin)
      .delete(`/admin/project/0`)
      .set('Authorization', 'bearer ' + bearer)
      .send();

    expect(res.statusCode).toBe(400);
  });
});
