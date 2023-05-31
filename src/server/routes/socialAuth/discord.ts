import { Router } from 'express';
import { bodyValidator } from '../../helpers';

import { authMiddleware } from '../../middlewares/authValidating';
import {
  discordAccessTokenService,
  discordDisconnectUserService,
  discordLoginService,
} from '../../services/socialAuth/discord';
import { DiscordEntryDto } from '../../types/dto/entry/discordDto';
import { Logger } from '../../helpers/dataDogLogger';
const dataDogLogger = new Logger();

export const discord = Router();

discord.get('/login', async (req, res, next) => {
  try {
    const loginObject = await discordLoginService();
    dataDogLogger.info(req, { loginObject });
    res.send(loginObject);
  } catch (err) {
    dataDogLogger.error(req, { err });
    next(err);
  }
});

discord.post('/token', authMiddleware, async (req, res, next) => {
  try {
    const discordOauthDto = await bodyValidator(DiscordEntryDto, req.body);

    const results = await discordAccessTokenService(discordOauthDto, req['investorId'] as number);
    dataDogLogger.info(req, { results });
    res.send(results);
  } catch (err) {
    dataDogLogger.error(req, { err });
    next(err);
  }
});

discord.post('/disconnect', authMiddleware, async (req, res, next) => {
  try {
    const results = await discordDisconnectUserService(req['investorId'] as number);
    dataDogLogger.info(req, { results });
    res.send(results);
  } catch (err) {
    dataDogLogger.error(req, { err });
    next(err);
  }
});
