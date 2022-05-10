import * as express from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';

import { errorRequestHandler } from './errorHandler';
import { project } from './project';
import { email } from './email';
import { abiFunctions } from './abi';
import { dashboard } from './dashboard';
import { network } from './network';

export const router = express.Router();

router.use(cors({ origin: '*' }));
router.use(bodyParser.urlencoded({ extended: false }));
router.use(bodyParser.json());

router.get('/healthcheck', async (req, res, next) => {
  return res.send({ success: true });
});

const api = express.Router();

router.use('/api', api);

api.use(project);
api.use(email);
api.use(abiFunctions);
api.use(dashboard);
api.use(network);
api.use(errorRequestHandler);
