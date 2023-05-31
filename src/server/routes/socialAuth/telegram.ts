import { Router } from 'express';

import { authMiddleware } from '../../middlewares/authValidating';
import {
  telegramAccessTokenService,
  telegramDisconnectUserService,
  telegramLoginService,
} from '../../services/socialAuth/telegram';
import { Logger } from '../../helpers/dataDogLogger';
const dataDogLogger = new Logger();

export const telegram = Router();

telegram.get('/login', async (req, res, next) => {
  try {
    const loginObject = telegramLoginService();
    dataDogLogger.info(req, { loginObject });
    res.send(loginObject);
  } catch (err) {
    dataDogLogger.error(req, { err });
    next(err);
  }
});

telegram.post('/validate', authMiddleware, async (req, res, next) => {
  try {
    const results = await telegramAccessTokenService(req.body, req['investorId'] as number);
    dataDogLogger.info(req, { results });
    res.send(results);
  } catch (err) {
    dataDogLogger.error(req, { err });
    next(err);
  }
});

telegram.post('/disconnect', authMiddleware, async (req, res, next) => {
  try {
    const results = await telegramDisconnectUserService(req['investorId'] as number);
    dataDogLogger.info(req, { results });
    res.send(results);
  } catch (err) {
    dataDogLogger.error(req, { err });
    next(err);
  }
});
