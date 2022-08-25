import * as express from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';
import * as correlator from 'correlation-id';

import { logger } from '../../shared/logger';

import { errorRequestHandler } from './errorHandler';
import { analytics } from './analytics';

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

router.use('/', api);

api.use(analytics);
api.use(errorRequestHandler);
