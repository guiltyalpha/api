import { Router } from 'express';
import { bodyValidator } from '../../helpers';

import { authMiddleware } from '../../middlewares/authValidating';
import {
  discordAccessTokenService,
  discordDisconnectUserService,
  discordLoginService,
} from '../../services/socialAuth/discord';
import { DiscordEntryDto } from '../../../db/types/interfaces/entry/discordDto';
import { Logger } from '../../helpers/dataDogLogger';
import { inviteTaskSubtractPoints } from '../../services/loyalty/loyaltyTask/loyaltyTask';
import { addExperience } from '../../services/experience';
const dataDogLogger = new Logger();

export const discord = Router();

discord.get('/login', async (req, res, next) => {
  try {
    const loginObject = await discordLoginService();
    dataDogLogger.info(req, { response: { loginObject } });
    res.send(loginObject);
  } catch (err) {
    next(err);
  }
});

discord.post('/token', authMiddleware, async (req, res, next) => {
  try {
    const discordOauthDto = await bodyValidator(DiscordEntryDto, req.body);

    const results = await discordAccessTokenService(discordOauthDto, req['investorId'] as number);
    dataDogLogger.info(req, { response: { results } });
    if (results && results.id && results.username) {
      await addExperience(req['investorId'] as number, { experienceType: 'connectDiscord' });
    }
    res.send(results);
  } catch (err) {
    next(err);
  }
});

discord.post('/disconnect', authMiddleware, async (req, res, next) => {
  try {
    await inviteTaskSubtractPoints(req['investorId'] as number, 'discord');
    const results = await discordDisconnectUserService(req['investorId'] as number);
    dataDogLogger.info(req, { response: { results } });
    res.send(results);
  } catch (err) {
    next(err);
  }
});
