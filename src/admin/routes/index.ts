import * as express from 'express';
import bodyParser from 'body-parser';

import { errorRequestHandler } from './errorHandler';
import { parseFormData } from '../services/formDataParser';
import { admin } from './admin';
import { login } from './login';
import { auth } from './auth';

export const router = express.Router();

router.get('/healthckeck', async (req, res, next) => {
  return res.send({ success: true });
});

router.use(bodyParser.urlencoded({ extended: false }));
router.use(bodyParser.json());
router.use(parseFormData);

router.use(login);

router.use(auth);

router.use('/admin', admin);

router.use(errorRequestHandler);
