import { Router } from 'express';

import { authMiddleware } from '../../middlewares/authValidating';
import {
  telegramAccessTokenService,
  telegramDisconnectUserService,
  telegramLoginService,
} from '../../services/socialAuth/telegram';
import { RequestLogger } from '../../services/logger';
import { subtractInviteTaskPoints } from '../../services/loyalty/task/loyaltyTask';
import { addExperience, subtractExperiencePoints } from '../../services/experience';
const logger = new RequestLogger();

export const telegram = Router();

telegram.get('/socials/telegram/connect', async (req, res, next) => {
  try {
    const loginObject = telegramLoginService();
    logger.info(req, { response: { loginObject } });
    res.send(loginObject);
  } catch (err) {
    next(err);
  }
});

telegram.post('/socials/telegram/confirm', authMiddleware, async (req, res, next) => {
  try {
    const results = await telegramAccessTokenService(req.body, req['investorId'] as number);
    logger.info(req, { response: { results } });
    if (results && results.id && results.username) {
      await addExperience(req['investorId'] as number, { experienceType: 'connectTelegram' });
    }
    res.send(results);
  } catch (err) {
    next(err);
  }
});

telegram.post('/socials/telegram/disconnect', authMiddleware, async (req, res, next) => {
  try {
    await subtractExperiencePoints(req['investorId'] as number, 'telegram');
    await subtractInviteTaskPoints(req['investorId'] as number, 'telegram');
    const results = await telegramDisconnectUserService(req['investorId'] as number);
    logger.info(req, { response: { results } });
    res.send(results);
  } catch (err) {
    next(err);
  }
});
