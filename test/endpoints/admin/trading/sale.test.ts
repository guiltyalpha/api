import 'jest';
import request from 'supertest';
import { admin } from '../../../../src/admin/app';
import { generateToken } from '../../../../src/shared/services/generateToken';
import { Sale, Project } from '../../../../src/db/entity';
import { loginCredentials } from '../../../assets/login';
import { AssetProjectType, createProject } from '../../../assets/project';
import { createSale, failedCreateSale, updateSale } from '../../../assets/sale';
import { constants } from '../../../../src/admin/config/constants';

import { dbClear, dbConnection, TestDb } from '../../../testDb';

describe('test admin sale endpoints', () => {
  let connection, bearer;
  let db: TestDb;
  const removeProjectIds: number[] = [];
  let savedProject: Project;

  beforeAll(async () => {
    bearer = generateToken(loginCredentials.correct.login, loginCredentials.correct.password, constants.AUTH_ENV);
    connection = await dbConnection();
    db = new TestDb(connection);

    savedProject = await db.save<Project>(Project, createProject(AssetProjectType.active));
    removeProjectIds.push(savedProject.id);
  });

  afterAll(async () => {
    await dbClear(connection, Project, 'id', removeProjectIds);
    await connection.close();
  });

  test('create sale', async () => {
    const saleResponse = await request(admin)
      .post('/admin/sale')
      .set('Authorization', 'bearer ' + bearer)
      .send(createSale(savedProject.id));

    expect(saleResponse.statusCode).toBe(200);
    expect(typeof saleResponse.body.id).toBe('number');

    const sale = await db.findOneById<Sale>(Sale, saleResponse.body.id);
    expect(sale.id).toBe(saleResponse.body.id);
    await db.deleteById(Sale, sale.id);
  });

  test('update sale by saleId', async () => {
    const sale = await db.save<Sale>(Sale, createSale(savedProject.id));

    const responseUpdatedSale = await request(admin)
      .put(`/admin/sale/${sale.id}`)
      .set('Authorization', 'bearer ' + bearer)
      .send(updateSale);

    expect(responseUpdatedSale.statusCode).toBe(200);
    const updatedSale = await db.findOneById<Sale>(Sale, sale.id);
    expect(updatedSale).toEqual(expect.objectContaining(updateSale));
    await db.deleteById(Sale, sale.id);
  });

  test('get sale by projectId for checking sale', async () => {
    const savedSale = await db.save<Sale>(Sale, createSale(savedProject.id));

    const responsedProject = await request(admin)
      .get(`/admin/project/${savedProject.id}`)
      .set('Authorization', 'bearer ' + bearer);

    expect(responsedProject.statusCode).toBe(200);

    const respondedSale = responsedProject.body.sales.find((aSale) => aSale.id === savedSale.id);

    expect(respondedSale).toEqual(
      expect.objectContaining({
        ...savedSale,
        createdAt: savedSale.createdAt.toISOString(),
        updatedAt: savedSale.updatedAt.toISOString(),
      }),
    );
  });

  test('delete sale', async () => {
    const savedSale = await db.save<Sale>(Sale, createSale(savedProject.id));

    const removeSale = await request(admin)
      .delete(`/admin/sale/${savedSale.id}`)
      .set('Authorization', 'bearer ' + bearer);

    expect(removeSale.statusCode).toBe(200);

    const sale = await db.findOneById<Sale>(Sale, savedSale.id);

    expect(sale).toBe(undefined);
  });

  test('create sale with failed validating', async () => {
    const saleResponse = await request(admin)
      .post('/admin/sale')
      .set('Authorization', 'bearer ' + bearer)
      .send(failedCreateSale(0));

    expect(saleResponse.statusCode).toBe(400);
  });

  test('update sale with wrong saleId', async () => {
    const removeSale = await request(admin)
      .put(`/admin/sale/0}`)
      .set('Authorization', 'bearer ' + bearer)
      .send();

    expect(removeSale.statusCode).toBe(400);
  });

  test('delete sale with wrong saleId', async () => {
    const removeSale = await request(admin)
      .delete(`/admin/sale/0}`)
      .set('Authorization', 'bearer ' + bearer);

    expect(removeSale.statusCode).toBe(400);
  });
});
