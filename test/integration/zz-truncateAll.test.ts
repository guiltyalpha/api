// tests/integration/user.test.ts
import request from 'supertest';
import { server } from '../../src/server/app';
import { dbConnection, dbTruncateAll } from '../testDb';
import { populateLoyaltyProject } from '../population/loyalty-project';

describe('Truncate Database Tests', () => {
  let connection;
  beforeAll(async () => {
    connection = await dbConnection();
    // dbTruncateAll();
  });

  it('/api/loyalty-projects truncate check', async () => {
    const response = await request(server).get(`/api/loyalty-projects`);
    expect(response.status).toBe(200);
  });
});
