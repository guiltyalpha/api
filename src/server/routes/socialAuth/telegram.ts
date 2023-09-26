import { Router } from 'express';

import { authMiddleware } from '../../middlewares/authValidating';
import {
  telegramAccessTokenService,
  telegramDisconnectUserService,
  telegramLoginService,
} from '../../services/socialAuth/telegram';
import { Logger } from '../../helpers/dataDogLogger';
import { inviteTaskSubtractPoints } from '../../services/loyalty/loyaltyTask/loyaltyTask';
import { addExperience } from '../../services/experience';
const dataDogLogger = new Logger();

export const telegram = Router();

telegram.get('/login', async (req, res, next) => {
  try {
    const loginObject = telegramLoginService();
    dataDogLogger.info(req, { response: { loginObject } });
    res.send(loginObject);
  } catch (err) {
    next(err);
  }
});

telegram.post('/validate', authMiddleware, async (req, res, next) => {
  try {
    const results = await telegramAccessTokenService(req.body, req['investorId'] as number);
    dataDogLogger.info(req, { response: { results } });
    if (results && results.id && results.username) {
      await addExperience(req['investorId'] as number, { experienceType: 'connectTelegram' });
    }
    res.send(results);
  } catch (err) {
    next(err);
  }
});

telegram.post('/disconnect', authMiddleware, async (req, res, next) => {
  try {
    await inviteTaskSubtractPoints(req['investorId'] as number, 'telegram');
    const results = await telegramDisconnectUserService(req['investorId'] as number);
    dataDogLogger.info(req, { response: { results } });
    res.send(results);
  } catch (err) {
    next(err);
  }
});
