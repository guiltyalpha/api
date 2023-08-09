import express from 'express';

import { getEvents, getEventByLink } from './../services/event';
import { Logger } from '../helpers/dataDogLogger';
import { NotFoundError, NotFoundErrorKeys } from '../errors/NotFoundError';
const dataDogLogger = new Logger();

export const event = express.Router();

event.get('/event', async (req, res, next) => {
  try {
    const events = await getEvents();
    dataDogLogger.info(req, { events });
    res.send(events);
  } catch (err) {
    next(err);
  }
});

event.get('/event/:eventLink', async (req, res, next) => {
  try {
    const { eventLink } = req.params;

    if (!eventLink) throw new NotFoundError(NotFoundErrorKeys.NotFound, 'no eventLink');
    const event = await getEventByLink(eventLink);
    dataDogLogger.info(req, { response: { event } });
    res.send(event);
  } catch (err) {
    next(err);
  }
});
