import * as express from 'express';
import { getConfig } from '../config';

export const router = express.Router();

router.get('/ping', async (req, res, next) => {
  const config = getConfig();
  return res.send(config);
});
