import 'jest';
import request from 'supertest';
import { Network, Project } from '../../../src/db/entity';

import { server } from '../../../src/server/app';
import { createNetwork } from '../../assets/network';
import { createProjectForSale, projectByLink, savedProject } from '../../assets/project';

import { dbClear, dbConnection, dbSave } from '../../testDb';

describe('test server project endpoints', () => {
  let connection, bearer, projectId, networkId;
  beforeAll(async () => {
    connection = await dbConnection();

    const savedNetwork = await dbSave(connection, Network, createNetwork);
    const savedInDbProject = await dbSave(connection, Project, createProjectForSale());

    networkId = savedNetwork.id as number;
    projectId = savedInDbProject.id as number;
    // linkTitle is auto generated field
    savedProject[0].linkTitle = savedInDbProject.linkTitle;
    savedProject[0].id = savedInDbProject.id;

    projectByLink.id = savedInDbProject.id;
  });

  afterAll(async () => {
    await dbClear(connection, Project, 'id', [projectId]);
    await dbClear(connection, Network, 'id', [networkId]);
    await connection.close();
  });

  test('get projects and check', async () => {
    const res = await request(server)
      .get(`/api/project`)
      .set('Authorization', 'bearer ' + bearer);

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(expect.objectContaining(savedProject));
  });

  test('get project by link and check', async () => {
    const res = await request(server)
      .get(`/api/project/${savedProject[0].linkTitle}`)
      .set('Authorization', 'bearer ' + bearer);

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(expect.objectContaining(projectByLink));
  });
});
