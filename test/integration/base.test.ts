// tests/integration/user.test.ts
import request from 'supertest';
import { server } from '../../src/server/app';
import { dbConnection, dbTruncateAll } from '../testDb';
import { populateLoyaltyProject } from '../population/loyalty-project';

describe('User Endpoint Tests', () => {
  let connection;
  beforeAll(async () => {
    connection = await dbConnection();
    populateLoyaltyProject();
  });

  afterAll(async () => {
    connection = await dbConnection();
    await dbTruncateAll();
  });

  it('should get a user by ID', async () => {
    const response = await request(server).get(`/api/loyalty-projects`);
    expect(response.status).toBe(200);
  });
});
