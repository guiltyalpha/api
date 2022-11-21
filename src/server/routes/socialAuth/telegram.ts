import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';
import express from 'express';

import { authMiddleware } from '../../middlewares/authValidating';
import { telegramAccessTokenService, telegramLoginService } from '../../services/socialAuth/telegram';

export const telegram = express.Router();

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
    const results = await telegramAccessTokenService(req.body, req['wallet']);

    res.send(results);
  } catch (err) {
    next(err);
  }
});
