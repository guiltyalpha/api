import 'jest';
import request from 'supertest';

import { admin } from '../../../../src/admin/app';
import { generateToken } from '../../../../src/shared/services/generateToken';
import { SocialTask } from '../../../../src/db/entity';
import { Project } from '../../../../src/db/entity/Project';
import { loginCredentials } from '../../../assets/login';
import {
  AssetProjectType,
  createProject,
  createSocialTask,
  failedCreateSocialTask,
  updateSocialTask,
} from '../../../assets/project';
import { constants } from '../../../../src/admin/config/constants';

import { dbClear, dbConnection, TestDb } from '../../../testDb';

describe('test admin socialTask endpoints', () => {
  const removeProjectIds: number[] = [];
  let connection, bearer;
  let db: TestDb;

  let project: Project;

  beforeAll(async () => {
    bearer = generateToken(loginCredentials.correct.login, loginCredentials.correct.password, constants.AUTH_ENV);
    connection = await dbConnection();
    db = new TestDb(connection);

    project = await db.save<Project>(Project, createProject(AssetProjectType.whitelistOpen));
    removeProjectIds.push(project.id);
  });

  afterAll(async () => {
    await dbClear(connection, Project, 'id', removeProjectIds);
    await connection.close();
  });

  test('create socialTask', async () => {
    const socialTaskResponse = await request(admin)
      .post(`/admin/project/${project.id}/socialtask`)
      .set('Authorization', 'bearer ' + bearer)
      .send(createSocialTask());

    expect(socialTaskResponse.statusCode).toBe(200);
    expect(typeof socialTaskResponse.body.id).toBe('number');

    const savedSocialTasks = (await db.findByCondition(SocialTask, {
      where: {
        projectId: project.id,
      },
    })) as SocialTask[];

    const savedSocialTask = savedSocialTasks.find((aSocialTask) => aSocialTask.id === socialTaskResponse.body.id);
    expect(savedSocialTask).not.toBe(undefined);
    await db.deleteById(SocialTask, socialTaskResponse.body.id);
  });

  test('update socialTask by socialTaskId', async () => {
    const savedSocialTask = await db.save<SocialTask>(SocialTask, createSocialTask(project.id));

    const res = await request(admin)
      .put(`/admin/project/${project.id}/socialtask/${savedSocialTask.id}`)
      .set('Authorization', 'bearer ' + bearer)
      .send(updateSocialTask);

    expect(res.statusCode).toBe(200);

    const updatedSocialTask = await db.findOneById(SocialTask, savedSocialTask.id);
    expect(updatedSocialTask).toEqual(expect.objectContaining(updateSocialTask));

    await db.deleteById(SocialTask, savedSocialTask.id);
  });

  test('get project with socialtasks by projectId', async () => {
    const savedSocialTask = await db.save<SocialTask>(SocialTask, createSocialTask(project.id));

    const res = await request(admin)
      .get(`/admin/project/${project.id}/socialtask`)
      .set('Authorization', 'bearer ' + bearer);

    expect(res.statusCode).toBe(200);

    const respondedSocialTask = res.body.find((aSocialTask) => aSocialTask.id === savedSocialTask.id);

    expect(respondedSocialTask).toEqual(
      expect.objectContaining({ ...savedSocialTask, createdAt: savedSocialTask.createdAt.toISOString() }),
    );

    await db.deleteById(SocialTask, savedSocialTask.id);
  });

  test('delete socialtask', async () => {
    const savedSocialTask = await db.save<SocialTask>(SocialTask, createSocialTask(project.id));

    const res = await request(admin)
      .delete(`/admin/project/${project.id}/socialtask/${savedSocialTask.id}`)
      .set('Authorization', 'bearer ' + bearer);

    expect(res.statusCode).toBe(200);

    const deletedSocialTask = await db.findOneById<SocialTask>(SocialTask, savedSocialTask.id);
    expect(deletedSocialTask).toBe(undefined);
  });

  test('create socialTask with failed validating', async () => {
    const socialTaskResponse = await request(admin)
      .post(`/admin/project/${project.id}/socialtask`)
      .set('Authorization', 'bearer ' + bearer)
      .send(failedCreateSocialTask);

    expect(socialTaskResponse.statusCode).toBe(400);
  });

  test('update socialTask with wrong id', async () => {
    const socialTaskResponse = await request(admin)
      .put(`/admin/project/${project.id}/socialtask/0`)
      .set('Authorization', 'bearer ' + bearer)
      .send();

    expect(socialTaskResponse.statusCode).toBe(400);
  });

  test('delete socialTask with wrong id', async () => {
    const socialTaskResponse = await request(admin)
      .delete(`/admin/project/${project.id}/socialtask/0`)
      .set('Authorization', 'bearer ' + bearer)
      .send();

    expect(socialTaskResponse.statusCode).toBe(400);
  });
});
