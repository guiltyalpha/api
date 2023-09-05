import express from 'express';

import { getAdvertisements } from './../services/advertisement';
import { Logger } from '../helpers/dataDogLogger';
const dataDogLogger = new Logger();

export const contracts = express.Router();

contracts.get('/contracts', async (req, res, next) => {
  try {
    const advertisements = await getAdvertisements();
    dataDogLogger.info(req, { advertisements });
    res.send(advertisements);
  } catch (err) {
    next(err);
  }
});
