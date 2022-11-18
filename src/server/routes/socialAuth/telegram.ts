import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';
import express from 'express';

import { authMiddleware } from '../../middlewares/authValidating';
import { discordAccessTokenService } from '../../services/socialAuth/discord';
import { telegramAccessTokenService, telegramLoginService } from '../../services/socialAuth/telegram';
import { TelegramOauthDto } from '../../types/dto/auth/telegram';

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
    const telegramOauthDto = plainToClass(TelegramOauthDto, req.body, {
      enableImplicitConversion: true,
      excludeExtraneousValues: true,
    });

    const validationErrors = await validate(telegramOauthDto, {
      validationError: { target: false, value: false },
    });

    if (validationErrors.length) {
      return next(validationErrors);
    }

    const results = await telegramAccessTokenService(telegramOauthDto, req['wallet']);

    res.send(results);
  } catch (err) {
    next(err);
  }
});
