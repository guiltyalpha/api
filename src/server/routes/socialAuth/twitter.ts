import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';
import express from 'express';

import { authMiddleware } from '../../middlewares/authValidating';
import { twitterGetAuthTokenAndUserService, twitterGetLoginUrlService } from '../../services/socialAuth/twitter';
import { TwitterOauthDto } from '../../types/dto/auth/twitter';

export const twitter = express.Router();

twitter.get('/login', async (req, res, next) => {
  try {
    const loginObject = await twitterGetLoginUrlService();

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

    const results = await twitterGetAuthTokenAndUserService(twitterOauthDto, req['wallet']);

    res.send(results);
  } catch (err) {
    next(err);
  }
});
