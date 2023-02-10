import * as express from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';
import * as correlator from 'correlation-id';

import { logger } from '../../shared/logger';

import { errorHandler } from './errorHandler';
import { events } from './events';
import { loyalty } from './loyalty';
import { auth } from './auth';

const log = logger(__filename);

export const router = express.Router();

router.use(cors({ origin: '*' }));
router.use(bodyParser.urlencoded({ extended: false }));
router.use(bodyParser.json());

router.get('/healthcheck', async (req, res, next) => {
  return res.send({ success: true });
});

const api = express.Router();

router.use((req, res, next) => {
  correlator.withId(() => {
    const $log = log.child({
      traceId: correlator.getId(),
      method: req.method,
      path: req.path,
      queries: req.query,
      body: req.body,
    });
    $log.trace('new request');
    next();
  });
});

api.use(events);
api.use(loyalty);
api.use(auth);
api.use(errorHandler);

router.use('/api', api);
