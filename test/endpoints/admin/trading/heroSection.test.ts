import 'jest';
import request from 'supertest';
import { Connection } from 'typeorm';

import { admin } from '../../../../src/admin/app';
import { generateToken } from '../../../../src/shared/services/generateToken';
import { HeroSection } from '../../../../src/db/entity';
import { Project } from '../../../../src/db/entity/Project';
import { createHeroSection, failedCreateHeroSection, updateHeroSection } from '../../../assets/heroSection';
import { loginCredentials } from '../../../assets/login';
import { AssetProjectType, createProject } from '../../../assets/project';
import { constants } from '../../../../src/admin/config/constants';

import { dbClear, dbConnection, TestDb } from '../../../testDb';

describe('test admin heroSection endpoints', () => {
  let bearer;
  let connection: Connection;
  let db: TestDb;
  const removeProjectIds: number[] = [];

  beforeAll(async () => {
    bearer = generateToken(loginCredentials.correct.login, loginCredentials.correct.password, constants.AUTH_ENV);
    connection = await dbConnection();
    db = new TestDb(connection);
  });

  afterAll(async () => {
    await dbClear(connection, Project, 'id', removeProjectIds);
    await connection.close();
  });

  test('create hero sections', async () => {
    const savedProject = await db.save<Project>(Project, createProject(AssetProjectType.active));
    removeProjectIds.push(savedProject.id);

    const heroSectionResponse = await request(admin)
      .post(`/admin/main`)
      .set('Authorization', 'bearer ' + bearer)
      .send(createHeroSection({ projectId: savedProject.id }));

    expect(heroSectionResponse.statusCode).toBe(200);
    expect(typeof heroSectionResponse.body.id).toBe('number');

    const savedHeroSection = await db.findOneById<HeroSection>(HeroSection, heroSectionResponse.body.id);

    expect(savedHeroSection).toEqual(expect.objectContaining(createHeroSection({ projectId: savedProject.id })));

    await db.deleteById(Project, savedProject.id); // cascade delete
  });

  test('create two hero sections and check priority', async () => {
    const savedProject = await db.save<Project>(Project, createProject(AssetProjectType.active));
    const secondSavedProject = await db.save<Project>(Project, createProject(AssetProjectType.active));

    removeProjectIds.push(savedProject.id, secondSavedProject.id);

    const firstHeroSectionResponse = await request(admin)
      .post(`/admin/main`)
      .set('Authorization', 'bearer ' + bearer)
      .send(createHeroSection({ projectId: savedProject.id }));

    expect(firstHeroSectionResponse.statusCode).toBe(200);
    expect(typeof firstHeroSectionResponse.body.id).toBe('number');

    const secondHeroSectionResponse = await request(admin)
      .post(`/admin/main`)
      .set('Authorization', 'bearer ' + bearer)
      .send(createHeroSection({ projectId: secondSavedProject.id }));

    expect(secondHeroSectionResponse.statusCode).toBe(200);
    expect(typeof secondHeroSectionResponse.body.id).toBe('number');

    const heroSectionWithPriority2 = await db.findOneById<HeroSection>(HeroSection, firstHeroSectionResponse.body.id);
    const heroSectionWithPriority1 = await db.findOneById<HeroSection>(HeroSection, secondHeroSectionResponse.body.id);

    expect(heroSectionWithPriority2.priorityNumber).toBeGreaterThan(heroSectionWithPriority1.priorityNumber);

    await db.deleteById(Project, savedProject.id); // cascade delete
    await db.deleteById(Project, secondSavedProject.id); // cascade delete
  }, 100_000);

  test('update heroProject and priorityNumber', async () => {
    const savedProject = await db.save<Project>(Project, createProject(AssetProjectType.active));
    const secondSavedProject = await db.save<Project>(Project, createProject(AssetProjectType.active));

    removeProjectIds.push(savedProject.id, secondSavedProject.id);

    const heroSectionWithPriority1 = await db.save<HeroSection>(
      HeroSection,
      createHeroSection({ projectId: savedProject.id, priorityNumber: 1 }),
    );
    const heroSectionWithPriority2 = await db.save<HeroSection>(
      HeroSection,
      createHeroSection({ projectId: secondSavedProject.id, priorityNumber: 2 }),
    );

    const updatedHeroSectionReponse = await request(admin)
      .put(`/admin/main/${heroSectionWithPriority2.id}`)
      .set('Authorization', 'bearer ' + bearer)
      .send({ priorityNumber: 1 });

    expect(updatedHeroSectionReponse.statusCode).toBe(200);

    const updatedHeroSectionWithNewPriority1 = await db.findOneById<HeroSection>(
      HeroSection,
      heroSectionWithPriority2.id,
    );
    const updatedHeroSectionWithNewPriority2 = await db.findOneById<HeroSection>(
      HeroSection,
      heroSectionWithPriority1.id,
    );

    expect(updatedHeroSectionWithNewPriority1).toEqual(
      expect.objectContaining({
        priorityNumber: 1,
      }),
    );
    expect(updatedHeroSectionWithNewPriority2).toEqual(
      expect.objectContaining({
        priorityNumber: 2,
      }),
    );

    await db.deleteById(Project, savedProject.id); // cascade delete
    await db.deleteById(Project, secondSavedProject.id); // cascade delete
  });

  test('update heroProject', async () => {
    const savedProject = await db.save<Project>(Project, createProject(AssetProjectType.active));

    removeProjectIds.push(savedProject.id);

    const heroSection = await db.save<HeroSection>(
      HeroSection,
      createHeroSection({ projectId: savedProject.id, priorityNumber: 1 }),
    );

    const updatedHeroSectionReponse = await request(admin)
      .put(`/admin/main/${heroSection.id}`)
      .set('Authorization', 'bearer ' + bearer)
      .send(updateHeroSection());

    expect(updatedHeroSectionReponse.statusCode).toBe(200);

    const updatedHeroSection = await db.findOneById<HeroSection>(HeroSection, heroSection.id);

    expect(updatedHeroSection).toEqual(expect.objectContaining(updateHeroSection()));

    await db.deleteById(Project, savedProject.id); // cascade delete
  });

  test('delete heroProject', async () => {
    const savedProject = await db.save<Project>(Project, createProject(AssetProjectType.active));
    removeProjectIds.push(savedProject.id);

    const heroSection = await db.save<HeroSection>(
      HeroSection,
      createHeroSection({ projectId: savedProject.id, priorityNumber: 1 }),
    );

    const deletedResponse = await request(admin)
      .delete(`/admin/main/${heroSection.id}`)
      .set('Authorization', 'bearer ' + bearer);

    expect(deletedResponse.statusCode).toBe(200);

    await db.deleteById(Project, savedProject.id); // cascade delete
  });

  test('create hero sections with failing validating', async () => {
    const heroSectionResponse = await request(admin)
      .post(`/admin/main`)
      .set('Authorization', 'bearer ' + bearer)
      .send(failedCreateHeroSection());

    expect(heroSectionResponse.statusCode).toBe(400);
  });

  test('update hero sections with wrong heroSectionId', async () => {
    const heroSectionResponse = await request(admin)
      .put(`/admin/main/0`)
      .set('Authorization', 'bearer ' + bearer)
      .send();

    expect(heroSectionResponse.statusCode).toBe(400);
  });

  test('delete hero sections with wrong heroSectionId', async () => {
    const heroSectionResponse = await request(admin)
      .delete(`/admin/main/0`)
      .set('Authorization', 'bearer ' + bearer)
      .send();

    expect(heroSectionResponse.statusCode).toBe(400);
  });
});
