import * as express from 'express';
import bodyParser from 'body-parser';

import { errorRequestHandler } from './errorHandler';
import { presale } from './presale';

export const router = express.Router();

router.use(bodyParser.urlencoded({ extended: false }));
router.use(bodyParser.json());

<<<<<<< HEAD
router.get('/healthckeck', async (req, res, next) => {
  return res.send({ success: true });
=======
router.get('/healthcheck', async (req, res, next) => {
  return res.send({ success: true });
});

router.get('/ping', async (req, res, next) => {
  const config = getConfig();
  return res.send(config);
>>>>>>> dev
});

router.use('/api', presale);

router.use(errorRequestHandler);
