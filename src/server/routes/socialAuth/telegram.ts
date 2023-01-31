import { Router } from 'express';

import { authMiddleware } from '../../middlewares/authValidating';
import {
  telegramAccessTokenService,
  telegramDisconnectUserService,
  telegramLoginService,
} from '../../services/socialAuth/telegram';

export const telegram = Router();

telegram.get('/login', async (req, res, next) => {
  try {
    const loginObject = telegramLoginService();

    res.send(loginObject);
  } catch (err) {
    next(err);
  }
});

telegram.post('/validate', authMiddleware, async (req, res, next) => {
  try {
    const results = await telegramAccessTokenService(req.body, req['investorId'] as number);

    res.send(results);
  } catch (err) {
    next(err);
  }
});

telegram.post('/disconnect', authMiddleware, async (req, res, next) => {
  try {
    const results = await telegramDisconnectUserService(req['investorId'] as number);

    res.send(results);
  } catch (err) {
    next(err);
  }
});
