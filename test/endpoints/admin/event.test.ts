import 'jest';
import request from 'supertest';

import { admin } from '../../../src/admin/app';
import { Event } from '../../../src/db/entity';
import { generateToken } from '../../../src/shared/services/generateToken';
import { constants } from '../../../src/admin/config/constants';
import { createEvent, failedCreateEvent, updateEvent } from '../../assets/event';
import { loginCredentials } from '../../assets/login';

import { dbClear, dbConnection, TestDb } from '../../testDb';

describe('test admin event endpoints', () => {
  let connection, bearer;
  const deleteEventIds: number[] = [];
  let db: TestDb;
  beforeAll(async () => {
    bearer = generateToken(loginCredentials.correct.login, loginCredentials.correct.password, constants.AUTH_ENV);
    connection = await dbConnection();
    db = new TestDb(connection);
  });

  afterAll(async () => {
    await dbClear(connection, Event, 'id', deleteEventIds);
    await connection.close();
  });

  test('create event', async () => {
    const res = await request(admin)
      .post('/admin/event')
      .set('Authorization', 'bearer ' + bearer)
      .send(createEvent({ isBanner: false }));

    expect(res.statusCode).toBe(200);

    const event = await db.findOneById<Event>(Event, res.body.id);
    expect(event.id).toBe(res.body.id);

    expect(event).toEqual(expect.objectContaining(createEvent({ isBanner: false, link: event.link })));

    deleteEventIds.push(event.id);
    await db.deleteById(Event, event.id);
  });

  test('update event by eventId', async () => {
    const savedEvent = await db.save<Event>(Event, createEvent({ isBanner: false }));
    deleteEventIds.push(savedEvent.id);

    const res = await request(admin)
      .put(`/admin/event/${savedEvent.id}`)
      .set('Authorization', 'bearer ' + bearer)
      .send(updateEvent);
    expect(res.statusCode).toBe(200);

    const updatedEvent = await db.findOneById<Event>(Event, savedEvent.id);
    expect(updatedEvent).toEqual(expect.objectContaining(updateEvent));
    await db.deleteById(Event, savedEvent.id);
  });

  test('update event is banner field', async () => {
    const savedEventWithBanner = await db.save<Event>(Event, createEvent({ isBanner: true }));
    const savedEventWithOutBanner = await db.save<Event>(Event, createEvent({ isBanner: false }));
    deleteEventIds.push(savedEventWithBanner.id, savedEventWithOutBanner.id);

    const res = await request(admin)
      .put(`/admin/event/${savedEventWithOutBanner.id}`)
      .set('Authorization', 'bearer ' + bearer)
      .send({ isBanner: true });
    expect(res.statusCode).toBe(200);

    const newWithBanner = await db.findOneById<Event>(Event, savedEventWithOutBanner.id);
    const newWithOutBanner = await db.findOneById<Event>(Event, savedEventWithBanner.id);

    expect(newWithBanner.isBanner).toBe(true);
    expect(newWithOutBanner.isBanner).toBe(false);

    await db.deleteById(Event, savedEventWithBanner.id);
    await db.deleteById(Event, savedEventWithOutBanner.id);
  });

  test('get event and check updates', async () => {
    const savedEvent = await db.save<Event>(Event, createEvent({ isBanner: false }));
    deleteEventIds.push(savedEvent.id);

    const res = await request(admin)
      .get(`/admin/event`)
      .set('Authorization', 'bearer ' + bearer);
    expect(res.statusCode).toBe(200);

    const respondedEvent = res.body.find((anEvent) => anEvent.id === savedEvent.id);
    expect(respondedEvent).toEqual(
      expect.objectContaining({ ...savedEvent, createdAt: savedEvent.createdAt.toISOString() }),
    );
    await db.deleteById(Event, savedEvent.id);
  });

  test('delete event', async () => {
    const savedEvent = await db.save<Event>(Event, createEvent({ isBanner: false }));
    deleteEventIds.push(savedEvent.id);

    const removeEvent = await request(admin)
      .delete(`/admin/event/${savedEvent.id}`)
      .set('Authorization', 'bearer ' + bearer);

    expect(removeEvent.statusCode).toBe(200);

    const network = await db.findOneById<Event>(Event, savedEvent.id);

    expect(network).toBe(undefined);
  });

  test('delete event when status true', async () => {
    const savedEvent = await db.save<Event>(Event, createEvent({ isBanner: true }));
    deleteEventIds.push(savedEvent.id);

    const removeEvent = await request(admin)
      .delete(`/admin/event/${savedEvent.id}`)
      .set('Authorization', 'bearer ' + bearer);

    expect(removeEvent.statusCode).toBe(400);
    await db.deleteById(Event, savedEvent.id);
  });

  test('create event with failed validating', async () => {
    const res = await request(admin)
      .post('/admin/network')
      .set('Authorization', 'bearer ' + bearer)
      .send(failedCreateEvent);

    expect(res.statusCode).toBe(400);
  });

  test('update event by failed eventId', async () => {
    const res = await request(admin)
      .put(`/admin/event/0`)
      .set('Authorization', 'bearer ' + bearer)
      .send();
    expect(res.statusCode).toBe(400);
  });

  test('delete event by failed eventId', async () => {
    const res = await request(admin)
      .delete(`/admin/network/0`)
      .set('Authorization', 'bearer ' + bearer)
      .send();

    expect(res.statusCode).toBe(400);
  });
});
