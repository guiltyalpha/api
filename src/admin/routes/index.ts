import * as express from 'express';
import bodyParser from 'body-parser';

import { errorRequestHandler } from './errorHandler';
import { parseFormData } from '../services/formDataParser';
import { admin } from './admin';

export const router = express.Router();

router.use(bodyParser.urlencoded({ extended: false }));
router.use(bodyParser.json());
router.use(parseFormData);

router.get('/healthckeck', async (req, res, next) => {
  return res.send({ success: true });
});

router.use('/admin', admin);

router.use(errorRequestHandler);
