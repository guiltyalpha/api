import { Router } from 'express';
import { bodyValidator } from '../../../shared/helpers/bodyValidator';

import { authMiddleware } from '../../middlewares/authValidating';
import {
  discordAccessTokenService,
  discordDisconnectUserService,
  discordLoginService,
} from '../../services/socialAuth/discord';
import { DiscordEntryDto } from '../../types/dto/entry/discordDto';

export const discord = Router();

discord.get('/login', async (req, res, next) => {
  try {
    const loginObject = await discordLoginService();

    res.send(loginObject);
  } catch (err) {
    next(err);
  }
});

discord.post('/token', authMiddleware, async (req, res, next) => {
  try {
    const discordOauthDto = await bodyValidator(DiscordEntryDto, req.body);

    const results = await discordAccessTokenService(discordOauthDto, req['investorId'] as number);

    res.send(results);
  } catch (err) {
    next(err);
  }
});

discord.post('/disconnect', authMiddleware, async (req, res, next) => {
  try {
    const results = await discordDisconnectUserService(req['investorId'] as number);

    res.send(results);
  } catch (err) {
    next(err);
  }
});
