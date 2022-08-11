import express from 'express';

import { getEvents, getEventByLink } from './../services/event';

export const event = express.Router();

event.get('/event', async (req, res, next) => {
  try {
    const events = await getEvents();
    res.send(events);
  } catch (err) {
    next(err);
  }
});

event.get('/event/:eventLink', async (req, res, next) => {
  try {
    const { eventLink } = req.params;

    if (!eventLink) throw new Error('no eventLink');
    const event = await getEventByLink(eventLink);

    res.send(event);
  } catch (err) {
    next(err);
  }
});
