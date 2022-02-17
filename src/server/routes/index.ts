import * as express from 'express';
import bodyParser from 'body-parser';

import { errorRequestHandler } from './errorHandler';
import { project } from './project';

export const router = express.Router();

router.use(bodyParser.urlencoded({ extended: false }));
router.use(bodyParser.json());

router.get('/healthckeck', async (req, res, next) => {
  return res.send({ success: true });
});

router.use('/api', project);

router.use(errorRequestHandler);
