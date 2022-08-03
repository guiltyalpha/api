import express from 'express';

import { getEvent } from './../services/event';

export const event = express.Router();

event.get('/event', async (req, res, next) => {
  try {
    const partners = await getEvent();

    res.send(partners);
  } catch (err) {
    next(err);
  }
});
