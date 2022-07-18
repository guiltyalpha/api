import { TestDb } from './../../testDb';
import 'jest';
import request from 'supertest';
import { Connection } from 'typeorm';
import { admin } from '../../../src/admin/app';
import { generateToken } from '../../../src/admin/services/generateToken';
import { Project, SocialTask } from '../../../src/db/entity';
import { loginCredentials } from '../../assets/login';
import { AssetProjectType, createProject, saveProject, updateProjectFields } from '../../assets/project';

import { dbClear, dbConnection, dbSave } from '../../testDb';

describe('test admin project endpoints', () => {
  const removeProjectIds: number[] = [];
  let connection: Connection;
  let bearer;

  beforeAll(async () => {
    bearer = generateToken(loginCredentials.correct.login, loginCredentials.correct.password);
    connection = await dbConnection();
  });

  afterAll(async () => {
    await dbClear(connection, Project, 'id', removeProjectIds);
    await connection.close();
  });

  test('create project with whitelist', async () => {
    const ProjectRepository = connection.getRepository(Project);
    const SocialTaskRepository = connection.getRepository(SocialTask);

    const res = await request(admin)
      .post('/admin/project')
      .set('Authorization', 'bearer ' + bearer)
      .send(createProject(AssetProjectType.whitelistOpen));

    expect(res.statusCode).toBe(200);

    removeProjectIds.push(res.body.id);
    const project = await ProjectRepository.findOneOrFail(res.body.id);
    expect(project.id).toBe(res.body.id);
    const socialTask = await SocialTaskRepository.find({
      where: {
        projectId: project.id,
      },
    });
    expect(socialTask.length).toBeGreaterThanOrEqual(1);
    await ProjectRepository.delete(projectId);
  });

  test('update project with whitelist by projectId', async () => {
    const db = new TestDb(connection);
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
    const db = new TestDb(connection);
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
    const db = new TestDb(connection);
    const savedProject = await db.save<Project>(Project, createProject(AssetProjectType.active));
    removeProjectIds.push(savedProject.id);

    const res = await request(admin)
      .delete(`/admin/project/${savedProject.id}`)
      .set('Authorization', 'bearer ' + bearer);

    expect(res.statusCode).toBe(200);

    const updatedProject = await db.findOneById<Project>(Project, savedProject.id);

    expect(updatedProject.deletedAt).not.toBe(null);
  });
});
