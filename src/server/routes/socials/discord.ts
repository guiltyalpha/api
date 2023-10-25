import { Router } from 'express';
import { bodyValidator } from '../../helpers';

import { authMiddleware } from '../../middlewares/authValidating';
import {
  discordAccessTokenService,
  discordDisconnectUserService,
  discordLoginService,
} from '../../services/socialAuth/discord';
import { DiscordEntryDto } from '../../../db/types/interfaces/entry/discordDto';
import { RequestLogger } from '../../services/logger';
import { subtractInviteTaskPoints } from '../../services/loyalty/task/loyaltyTask';
import { addExperience, subtractExperiencePoints } from '../../services/experience';

const logger = new RequestLogger();
export const discord = Router();

discord.get('/socials/discord/connect', async (req, res, next) => {
  try {
    const loginObject = await discordLoginService();
    logger.info(req, { response: { loginObject } });
    res.send(loginObject);
  } catch (err) {
    next(err);
  }
});

discord.post('/socials/discord/confirm', authMiddleware, async (req, res, next) => {
  try {
    const discordOauthDto = await bodyValidator(DiscordEntryDto, req.body);

    const results = await discordAccessTokenService(discordOauthDto, req['investorId'] as number);
    logger.info(req, { response: { results } });
    if (results && results.id && results.username) {
      await addExperience(req['investorId'] as number, { experienceType: 'connectDiscord' });
    }
    res.send(results);
  } catch (err) {
    next(err);
  }
});

discord.post('/socials/discord/disconnect', authMiddleware, async (req, res, next) => {
  try {
    await subtractExperiencePoints(req['investorId'] as number, 'discord');
    await subtractInviteTaskPoints(req['investorId'] as number, 'discord');
    const results = await discordDisconnectUserService(req['investorId'] as number);
    logger.info(req, { response: { results } });
    res.send(results);
  } catch (err) {
    next(err);
  }
});
