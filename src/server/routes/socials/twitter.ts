import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';
import express from 'express';

import { authMiddleware } from '../../middlewares/authValidating';
import { twitterLoginService, twitterOauthService } from '../../services/socials';
import { TwitterOauthDto } from '../../types/dto/auth/twitter';

export const twitter = express.Router();

twitter.get('/login', async (req, res, next) => {
  try {
    const loginObject = await twitterLoginService();

    res.send(loginObject);
  } catch (err) {
    next(err);
  }
});

twitter.post('/token', authMiddleware, async (req, res, next) => {
  try {
    const twitterOauthDto = plainToClass(TwitterOauthDto, req.body, {
      enableImplicitConversion: true,
      excludeExtraneousValues: true,
    });

    const validationErrors = await validate(twitterOauthDto, {
      validationError: { target: false, value: false },
    });

    if (validationErrors.length) {
      return next(validationErrors);
    }

    const results = await twitterOauthService(twitterOauthDto, req['wallet']);

    res.send(results);
  } catch (err) {
    next(err);
  }
});
