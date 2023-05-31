import express from 'express';

import { getEvents, getEventByLink } from './../services/event';
import { Logger } from '../helpers/dataDogLogger';
const dataDogLogger = new Logger();

export const event = express.Router();

event.get('/event', async (req, res, next) => {
  try {
    const events = await getEvents();
    dataDogLogger.info(req, { events });
    res.send(events);
  } catch (err) {
    dataDogLogger.error(req, { err });
    next(err);
  }
});

event.get('/event/:eventLink', async (req, res, next) => {
  try {
    const { eventLink } = req.params;

    if (!eventLink) throw new Error('no eventLink');
    const event = await getEventByLink(eventLink);
    dataDogLogger.info(req, { event });
    res.send(event);
  } catch (err) {
    dataDogLogger.error(req, { err });
    next(err);
  }
});
