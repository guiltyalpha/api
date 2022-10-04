import 'jest';
import request from 'supertest';

import { analytics } from '../../../src/analytics/app';
import { events } from './../../assets/events';
import { loginCredentials } from '../../assets/login';
import { dbConnection, dbTruncate, dbClear } from '../../testDb';
import { AnalyticsEvent } from '../../../src/db/entity/AnalyticsEvent';
import { BrowserData } from '../../../src/db/entity/BrowserData';
import { PersonalData } from '../../../src/db/entity/PersonalData';
import { generateToken } from '../../../src/shared/services/generateToken';
import { constants } from '../../../src/admin/config/constants';
import { Connection } from 'typeorm';

describe('test admin email endpoints', () => {
  let connection: Connection;
  beforeAll(async () => {
    connection = await dbConnection();
  });

  afterAll(async () => {
    await dbTruncate(connection, AnalyticsEvent);
    const browserDataRepository = connection.getRepository(BrowserData);
    const personalDataRepository = connection.getRepository(PersonalData);
    const deletePersonalDataIds = await personalDataRepository.find({ select: ['id'] });
    const deleteBrowserDataIds = await browserDataRepository.find({ select: ['id'] });
    await dbClear(
      connection,
      BrowserData,
      'id',
      deleteBrowserDataIds.map((x) => x.id),
    );
    await dbClear(
      connection,
      PersonalData,
      'id',
      deletePersonalDataIds.map((x) => x.id),
    );

    await connection.close();
  });

  describe('test event endpoint', () => {
    test('correct save event, pesonal data, browser data', async () => {
      const res = await request(analytics).post('/api/event').send(events.valid);
      await request(analytics).post('/api/event').send(events.valid);
      await request(analytics).post('/api/event').send(events.valid);
      expect(res.statusCode).toBe(200);

      const eventRepository = connection.getRepository(AnalyticsEvent);
      const browserDataRepository = connection.getRepository(BrowserData);
      const personalDataRepository = connection.getRepository(PersonalData);

      const eventsRecords = await eventRepository.find();
      const personalDataRecords = await personalDataRepository.find();
      const browserDataRecords = await browserDataRepository.find();

      expect(eventsRecords.length).toEqual(3);
      expect(personalDataRecords.length).toEqual(1);
      expect(browserDataRecords.length).toEqual(1);
    });

    test('not valid params', async () => {
      const res = await request(analytics).post('/api/event').send(events.notValid);
      expect(res.statusCode).toBe(400);
    });
  });

  describe('test login endpoint', () => {
    test('correct login data', async () => {
      const res = await request(analytics).post('/api/login').send(loginCredentials.correctAnalytics);

      expect(res.statusCode).toBe(200);
      expect(typeof res.body.token).toBe('string');
    });

    test('wrong login data', async () => {
      const res = await request(analytics).post('/api/login').send(loginCredentials.wrong);

      expect(res.statusCode).toBe(401);
    });
  });
});
