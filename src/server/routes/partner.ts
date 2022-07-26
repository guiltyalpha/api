import express from 'express';

import { getPartners } from '../services/partner';

export const partners = express.Router();

partners.get('/partners', async (req, res, next) => {
  try {
    const partners = await getPartners();

    res.send(partners);
  } catch (err) {
    next(err);
  }
});
