// tests/integration/user.test.ts
import request from 'supertest';
import { server } from '../../src/server/app';
import { dbConnection, dbTruncateAll } from '../testDb';
import { populateLoyaltyProject } from '../population/loyalty-project';
import { populateLoyaltyTasks } from '../population/loyalty-task';

describe('Populate Database Tests', () => {
  let connection;
  beforeAll(async () => {
    connection = await dbConnection();
    populateLoyaltyProject();
    populateLoyaltyTasks();
  });

  it('/api/loyalty-projects check db populate', async () => {
    const response = await request(server).get(`/api/loyalty-projects`);
    expect(response.status).toBe(200);
  });
});
