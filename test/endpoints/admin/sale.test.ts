import 'jest';
import request from 'supertest';
import { admin } from '../../../src/admin/app';
import { Project } from '../../../src/db/entity/Project';
import { loginCredentials } from '../../assets/login';
import { AssetProjectType, createProject } from '../../assets/project';
import { createSale, updateSale } from '../../assets/sale';

import { dbClear, dbConnection } from '../../testDb';

describe('test admin sale endpoints', () => {
  let connection, bearer, projectId, saleId;
  const removeProjectIds: number[] = [];

  beforeAll(async () => {
    connection = await dbConnection();
  });

  afterAll(async () => {
    await dbClear(connection, Project, 'id', removeProjectIds);
    await connection.close();
  });

  test('get bearer for sale endpoints', async () => {
    const res = await request(admin).post('/login').send(loginCredentials.correct);

    expect(res.statusCode).toBe(200);
    expect(typeof res.body.token).toBe('string');

    bearer = res.body.token;
  });

  test('create project and sale', async () => {
    const projectResponse = await request(admin)
      .post('/admin/project')
      .set('Authorization', 'bearer ' + bearer)
      .send(createProject(AssetProjectType.active));

    expect(projectResponse.statusCode).toBe(200);
    expect(typeof projectResponse.body.id).toBe('number');

    projectId = projectResponse.body.id;
    removeProjectIds.push(projectId);

    const saleResponse = await request(admin)
      .post('/admin/sale')
      .set('Authorization', 'bearer ' + bearer)
      .send(createSale(projectId));

    expect(saleResponse.statusCode).toBe(200);
    expect(typeof saleResponse.body.id).toBe('number');
    saleId = saleResponse.body.id;
  });

  test('update sale by saleId', async () => {
    const res = await request(admin)
      .put(`/admin/sale/${saleId}`)
      .set('Authorization', 'bearer ' + bearer)
      .send(updateSale);

    expect(res.statusCode).toBe(200);
  });

  test('get project by projectId for checking sale', async () => {
    const res = await request(admin)
      .get(`/admin/project/${projectId}`)
      .set('Authorization', 'bearer ' + bearer);

    expect(res.statusCode).toBe(200);
    expect(res.body.sales[0]).toEqual(expect.objectContaining(updateSale));
  });

  test('delete sale and project', async () => {
    const removeSale = await request(admin)
      .delete(`/admin/sale/${saleId}`)
      .set('Authorization', 'bearer ' + bearer);

    expect(removeSale.statusCode).toBe(200);

    const removeProject = await request(admin)
      .delete(`/admin/project/${projectId}`)
      .set('Authorization', 'bearer ' + bearer);

    expect(removeProject.statusCode).toBe(200);
  });
});
