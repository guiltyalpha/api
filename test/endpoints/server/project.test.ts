import 'jest';
import request from 'supertest';
import { HeroSection, Network, Project, SocialTask } from '../../../src/db/entity';

import { server } from '../../../src/server/app';
import { createHeroSection, savedHeroSection } from '../../assets/heroSection';
import { createNetwork } from '../../assets/network';
import {
  AssetProjectType,
  createProject,
  createSocialTaskForWhitelistedProject,
  expectedMainProject,
  expectedProject,
  getProjectStatus,
  savedWhitelistInfo,
} from '../../assets/project';

import { dbClear, dbConnection, dbSave } from '../../testDb';

describe('test server project endpoints', () => {
  const removingProjectIds: number[] = [];
  let connection, networkId, heroProjectId, socialTaskId;

  let activeProject, closedProject, openWhitelistProject, closedWhitelistProject;
  let socialTask;

  beforeAll(async () => {
    connection = await dbConnection();

    const savedNetwork = await dbSave(connection, Network, createNetwork);
    networkId = savedNetwork.id as number;

    const savedActiveProject = (await dbSave(connection, Project, createProject(AssetProjectType.active))) as Project;
    const savedClosedProject = (await dbSave(connection, Project, createProject(AssetProjectType.closed))) as Project;
    const savedOpenWhitelistProject = (await dbSave(
      connection,
      Project,
      createProject(AssetProjectType.whitelistOpen),
    )) as Project;
    const savedClosedWhitelistProject = (await dbSave(
      connection,
      Project,
      createProject(AssetProjectType.whitelistClosed),
    )) as Project;

    removingProjectIds.push(
      savedActiveProject.id,
      savedClosedProject.id,
      savedOpenWhitelistProject.id,
      savedClosedWhitelistProject.id,
    );

    activeProject = {
      id: savedActiveProject.id,
      linkTitle: savedActiveProject.linkTitle,
    };

    closedProject = {
      id: savedClosedProject.id,
      linkTitle: savedClosedProject.linkTitle,
    };

    openWhitelistProject = {
      id: savedOpenWhitelistProject.id,
      linkTitle: savedOpenWhitelistProject.linkTitle,
    };

    closedWhitelistProject = {
      id: savedClosedWhitelistProject.id,
      linkTitle: savedClosedWhitelistProject.linkTitle,
    };

    const savedHeroProject = (await dbSave(
      connection,
      HeroSection,
      createHeroSection(activeProject.id, true),
    )) as HeroSection;
    heroProjectId = savedHeroProject.id;

    const savedSociaTaskForWhitelistProject = (await dbSave(connection, SocialTask, {
      ...createSocialTaskForWhitelistedProject,
      projectId: openWhitelistProject.id,
    })) as SocialTask;
    socialTaskId = savedSociaTaskForWhitelistProject.id;

    socialTask = {
      id: socialTaskId,
      createdAt: savedSociaTaskForWhitelistProject.createdAt,
    };
  });

  afterAll(async () => {
    await dbClear(connection, SocialTask, 'id', [socialTaskId]);
    await dbClear(connection, HeroSection, 'id', [heroProjectId]);
    await dbClear(connection, Project, 'id', removingProjectIds);
    await dbClear(connection, Network, 'id', [networkId]);
    await connection.close();
  });

  test('get projects and check', async () => {
    const res = await request(server).get(`/api/project`);

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(
      expect.arrayContaining([
        expect.objectContaining(
          expectedMainProject(AssetProjectType.active, activeProject.id, activeProject.linkTitle),
        ),
        expect.objectContaining(
          expectedMainProject(AssetProjectType.closed, closedProject.id, closedProject.linkTitle),
        ),
        expect.objectContaining(
          expectedMainProject(AssetProjectType.whitelistOpen, openWhitelistProject.id, openWhitelistProject.linkTitle),
        ),
        expect.objectContaining(
          expectedMainProject(
            AssetProjectType.whitelistClosed,
            closedWhitelistProject.id,
            closedWhitelistProject.linkTitle,
          ),
        ),
      ]),
    );
  });

  test('get project by link and check', async () => {
    const res = await request(server).get(`/api/project/${activeProject.linkTitle}`);

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(expect.objectContaining(expectedProject(AssetProjectType.active, activeProject.id)));
  });

  test('get project statuses', async () => {
    const res = await request(server).get(`/api/projects/statuses`);

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(
      expect.arrayContaining([
        {
          id: activeProject.id,
          status: getProjectStatus(AssetProjectType.active),
        },
        {
          id: closedProject.id,
          status: getProjectStatus(AssetProjectType.closed),
        },
        {
          id: openWhitelistProject.id,
          status: getProjectStatus(AssetProjectType.whitelistOpen),
        },
        {
          id: closedWhitelistProject.id,
          status: getProjectStatus(AssetProjectType.whitelistClosed),
        },
      ]),
    );
  });

  test('get project status: Sale', async () => {
    const res = await request(server).get(`/api/project/${activeProject.id}/status`);

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(
      expect.objectContaining({
        id: activeProject.id,
        status: getProjectStatus(AssetProjectType.active),
      }),
    );
  });

  test('get project status: Ended', async () => {
    const res = await request(server).get(`/api/project/${closedProject.id}/status`);

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(
      expect.objectContaining({
        id: closedProject.id,
        status: getProjectStatus(AssetProjectType.closed),
      }),
    );
  });

  test('get main section(hero projects)', async () => {
    const res = await request(server).get(`/api/main`);

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(
      expect.arrayContaining([
        expect.objectContaining(
          savedHeroSection(activeProject.id, 1, activeProject.linkTitle, 'testProjectName-active'),
        ),
      ]),
    );
  });

  test('get whitelist data for project', async () => {
    const res = await request(server).get(`/api/project/${openWhitelistProject.linkTitle}/whitelist`);

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(
      expect.objectContaining(
        savedWhitelistInfo(openWhitelistProject.id, socialTaskId, socialTask.createdAt.toISOString()),
      ),
    );
  });
});
