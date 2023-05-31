import express from 'express';
import { getLoyaltyEvent } from '../services/loyaltyEvent';
import { Logger } from '../helpers/dataDogLogger';
const dataDogLogger = new Logger();

export const loyaltyEvent = express.Router();

loyaltyEvent.get('/loyalty-event', async (req, res, next) => {
  try {
    const events = await getLoyaltyEvent();
    dataDogLogger.info(req, { events });
    res.send(events);
  } catch (err) {
    dataDogLogger.error(req, { err });
    next(err);
  }
});
