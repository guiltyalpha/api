import { Router } from 'express';

import { bodyValidator } from '../../helpers';
import { authMiddleware } from '../../middlewares/authValidating';
import {
  twitterGetAuthTokenAndUserService,
  twitterGetLoginUrlService,
  twitterDisconnectUserService,
} from '../../services/socialAuth/twitter';
import { TwitterEntryDto } from '../../../db/types/interfaces/entry/twitterDto';
import { Logger } from '../../helpers/dataDogLogger';
import { inviteTaskSubtractPoints } from '../../services/loyalty/loyaltyTask/loyaltyTask';
import { addExperience } from '../../services/experience';
const dataDogLogger = new Logger();

export const twitter = Router();

twitter.get('/login', async (req, res, next) => {
  try {
    const authObject = await twitterGetLoginUrlService();
    dataDogLogger.info(req, { response: { authObject } });
    res.send(authObject);
  } catch (err) {
    next(err);
  }
});

twitter.post('/token', authMiddleware, async (req, res, next) => {
  try {
    const twitterOauthDto = await bodyValidator(TwitterEntryDto, req.body);

    const results = await twitterGetAuthTokenAndUserService(twitterOauthDto, req['investorId']);
    dataDogLogger.info(req, { response: { results } });
    if (results && results.twitterId && results.username) {
      await addExperience(req['investorId'] as number, { experienceType: 'connectTwitter' });
    }
    res.send(results);
  } catch (err) {
    next(err);
  }
});

twitter.post('/disconnect', authMiddleware, async (req, res, next) => {
  try {
    await inviteTaskSubtractPoints(req['investorId'] as number, 'twitter');
    const results = await twitterDisconnectUserService(req['investorId']);
    dataDogLogger.info(req, { response: { results } });
    res.send(results);
  } catch (err) {
    next(err);
  }
});
