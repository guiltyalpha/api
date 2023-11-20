import express from 'express';

import { SocialTypesEnum } from '../../db/types/interfaces/socials';
import { confirmSocials, disconnectSocials, socialsBodyValidator, connectSocials } from '../services/auth';
import { authMiddleware } from '../middlewares/authValidating';
import { RequestLogger } from '../services/logger';
import { addExperience, subtractExperiencePoints } from '../services/experience';
import { subtractInviteTaskPoints } from '../services/loyalty/task/loyaltyTask';
const logger = new RequestLogger();

export const socials = express.Router();

socials.get('/socials/:socialsType/connect', async (req, res, next) => {
  try {
    const redirectPath = req.query.redirect_to as string | undefined;

    const loginObject = await connectSocials(req.params.socialsType as SocialTypesEnum, redirectPath);
    res.send(loginObject);
  } catch (error) {
    next(error);
  }
});

socials.post('/socials/:socialsType/confirm', authMiddleware, async (req, res, next) => {
  try {
    const oauthDto = await socialsBodyValidator(req.params.socialsType as SocialTypesEnum, req.body);

    const results = await confirmSocials(
      req.params.socialsType as SocialTypesEnum,
      oauthDto,
      req['investorId'] as number,
    );

    logger.info(req, { response: { results } });

    if (results && results.id && results.username && req.params.socialsType == SocialTypesEnum.Telegram) {
      await addExperience(req['investorId'] as number, { experienceType: 'connectTelegram' });
    } else if (results && results.id && results.username && req.params.socialsType == SocialTypesEnum.Discord) {
      await addExperience(req['investorId'] as number, { experienceType: 'connectDiscord' });
    }

    res.send(results);
  } catch (error) {
    next(error);
  }
});

socials.post('/socials/:socialsType/disconnect', authMiddleware, async (req, res, next) => {
  try {
    const results = await disconnectSocials(req.params.socialsType as SocialTypesEnum, req['investorId'] as number);
    logger.info(req, { response: { results } });

    if (req.params.socialsType == SocialTypesEnum.Telegram) {
      await subtractExperiencePoints(req['investorId'] as number, 'discord');
      await subtractInviteTaskPoints(req['investorId'] as number, 'discord');
    } else if (req.params.socialsType == SocialTypesEnum.Discord) {
      await subtractExperiencePoints(req['investorId'] as number, 'telegram');
      await subtractInviteTaskPoints(req['investorId'] as number, 'telegram');
    }

    res.send(results);
  } catch (error) {
    next(error);
  }
});
