import 'jest';
import request from 'supertest';
import { Network, Project } from '../../../src/db/entity';

import { server } from '../../../src/server/app';
import { createNetwork } from '../../assets/network';
import { AssetProjectType, createProject, expectedMainProject, expectedProject } from '../../assets/project';

import { dbClear, dbConnection, dbSave } from '../../testDb';

describe('test server project endpoints', () => {
  const removingProjectIds: number[] = [];
  let connection, bearer, networkId;

  let activeProject, closedProject, openWhitelistProject, closedWhitelistProject;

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
  });

  afterAll(async () => {
    await dbClear(connection, Project, 'id', removingProjectIds);
    await dbClear(connection, Network, 'id', [networkId]);
    await connection.close();
  });

  test('get projects and check', async () => {
    const res = await request(server)
      .get(`/api/project`)
      .set('Authorization', 'bearer ' + bearer);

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
    const res = await request(server)
      .get(`/api/project/${activeProject.linkTitle}`)
      .set('Authorization', 'bearer ' + bearer);

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(expect.objectContaining(expectedProject(AssetProjectType.active, activeProject.id)));
  });
});
