import express from 'express';

import { getPresale, getPresales } from '../services/presale';

export const presale = express.Router();

presale.get('/presale', async (req, res, next) => {
  try {
    const result = await getPresales();

    res.send(result);
  } catch (err) {
    next(err);
  }
});

presale.get('/presale/:id', async (req, res, next) => {
  try {
    const presaleId = parseInt(req.params.id, 10);

    const result = await getPresale(presaleId);

    res.send(result);
  } catch (err) {
    next(err);
  }
});
