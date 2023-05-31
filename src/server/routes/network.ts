import express from 'express';

import { getNetworks } from '../services/network';
import { Logger } from '../helpers/dataDogLogger';
const dataDogLogger = new Logger();

export const network = express.Router();

network.get('/networks', async (req, res, next) => {
  try {
    const result = await getNetworks();
    dataDogLogger.info(req, { result });
    res.send(result);
  } catch (err) {
    dataDogLogger.error(req, { err });
    next(err);
  }
});
