import express from 'express';

import { getNetworks } from '../services/network';

export const network = express.Router();

network.get('/networks', async (req, res, next) => {
  try {
    const result = await getNetworks();

    res.send(result);
  } catch (err) {
    next(err);
  }
});
