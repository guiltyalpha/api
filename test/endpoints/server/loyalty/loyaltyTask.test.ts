import { LoyaltyTaskType } from '../../../../src/shared/types/interfaces/loyalty';
import { Connection } from 'typeorm';
import { getAuthToken, testWallet } from '../../../assets/authToken';
import { AssetLoyaltyProjectType, createLoyaltyProject, frontendLoyaltyTask } from '../../../assets/loyaltyProject';
import { AssetLoyaltyTaskStatus, createAssetLoyaltyTask, doneAssetLoyaltyTask } from '../../../assets/loyaltyTask';

import { dbConnection, TestDb } from '../../../testDb';
import { admin } from '../../../../src/admin/app';
import { generateToken } from '../../../../src/shared/services/generateToken';
import { loginCredentials } from '../../../assets/login';
import { constants } from '../../../../src/admin/config/constants';
import { saveLocalization } from '../../../../src/admin/services/localization';
import { plainToClass } from 'class-transformer';
import { CreateLocalizationDto } from '../../../../src/admin/types/dto/LozalizationDto';
import request from 'supertest';
import { server } from '../../../../src/server/app';

jest.setTimeout(100000);

describe('test server loyalty projects endpoint', () => {
  let connection: Connection;
  let bearer;
  let adminBearer;
  let db: TestDb;

  beforeAll(async () => {
    bearer = getAuthToken();
    adminBearer = generateToken(loginCredentials.correct.login, loginCredentials.correct.password, constants.AUTH_ENV);
    connection = await dbConnection();
    db = new TestDb(connection);
  });

  afterAll(async () => {
    await connection.close();
  });

  test('test get loyalty tasks onboarding', async () => {
    return request(server)
      .get(`/api/loyalty-task/${activeLoyaltyProject.linkTitle}`)
      .set('Authorization', 'bearer ' + bearer)
      .set('Language', 'ru');
  });
});
