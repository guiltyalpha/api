import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';
import express from 'express';

import { discordAccessTokenService, discordLoginService } from '../../services/socialAuth/discord';
import { DiscordOauthDto } from '../../types/dto/auth/discord';

export const discord = express.Router();

discord.get('/login', async (req, res, next) => {
  try {
    const loginObject = await discordLoginService();

    res.send(loginObject);
  } catch (err) {
    next(err);
  }
});

discord.post('/token', async (req, res, next) => {
  try {
    const discordOauthDto = plainToClass(DiscordOauthDto, req.body, {
      enableImplicitConversion: true,
      excludeExtraneousValues: true,
    });

    const validationErrors = await validate(discordOauthDto, {
      validationError: { target: false, value: false },
    });

    if (validationErrors.length) {
      return next(validationErrors);
    }

    const results = await discordAccessTokenService(discordOauthDto);

    res.send(results);
  } catch (err) {
    next(err);
  }
});
