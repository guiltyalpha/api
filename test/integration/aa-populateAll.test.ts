// tests/integration/user.test.ts
import request from 'supertest';
import { server } from '../../src/server/app';
import { dbConnection, dbTruncateAll } from '../testDb';
import { populateLoyaltyProject } from '../population/loyalty-project';
import { populateLoyaltyTasks } from '../population/loyalty-task';
import { populateLoyaltyRewards } from '../population/loyalty-reward';
import { populateTokens } from '../population/token';
import { populateInvestor } from '../population/investor';
import { populateEmailUsers } from '../population/email-user';
import { populateTokensStorage } from '../population/token-storage';

describe('Populate Database Tests', () => {
  let connection;
  beforeAll(async () => {
    connection = await dbConnection();
    await dbTruncateAll();
    await populateInvestor();
    await populateLoyaltyProject();
    await populateLoyaltyTasks();
    await populateTokens();
    await populateLoyaltyRewards();
    await populateEmailUsers();
    await populateTokensStorage();
  });

  it('healthcheck endpoint', async () => {
    const response = await request(server).get(`/healthcheck`);
    expect(response.status).toBe(200);
  });
});
