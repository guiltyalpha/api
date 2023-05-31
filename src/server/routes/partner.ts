import express from 'express';

import { getPartners } from '../services/partner';
import { Logger } from '../helpers/dataDogLogger';
const dataDogLogger = new Logger();

export const partners = express.Router();

partners.get('/partners', async (req, res, next) => {
  try {
    const partners = await getPartners();
    dataDogLogger.info(req, { partners });
    res.send(partners);
  } catch (err) {
    dataDogLogger.error(req, { err });
    next(err);
  }
});
