import * as express from 'express';
import bodyParser from 'body-parser';

import { errorRequestHandler } from './errorHandler';

import { getConfig } from '../config';

export const router = express.Router();

router.use(bodyParser.urlencoded({ extended: false }));
router.use(bodyParser.json());

router.get('/healthcheck', async (req, res, next) => {
  return res.send({ success: true });
});

router.get('/ping', async (req, res, next) => {
  const config = getConfig();
  return res.send(config);
});

router.post('/pong', async (req, res, next) => {
  console.log(req.body);
  return res.send('ok');
});

router.use(errorRequestHandler);
