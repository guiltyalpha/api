import { Router } from 'express';
import { bodyValidator } from '../../helpers';
import { authMiddleware } from '../../middlewares/authValidating';
import {
  twitterGetAuthTokenAndUserService,
  twitterGetLoginUrlService,
  twitterDisconnectUserService,
} from '../../services/socialAuth/twitter';
import { TwitterEntryDto } from '../../../db/types/interfaces/entry/twitterDto';
import { RequestLogger } from '../../services/logger';
import { subtractInviteTaskPoints } from '../../services/loyalty/task/loyaltyTask';
import { addExperience, subtractExperiencePoints } from '../../services/experience';
const logger = new RequestLogger();

export const twitter = Router();

twitter.get('/auth/twitter/login', async (req, res, next) => {
  try {
    const authObject = await twitterGetLoginUrlService();
    logger.info(req, { response: { authObject } });
    res.send(authObject);
  } catch (err) {
    next(err);
  }
});

twitter.post('/auth/twitter/confirm', authMiddleware, async (req, res, next) => {
  try {
    const twitterOauthDto = await bodyValidator(TwitterEntryDto, req.body);

    const results = await twitterGetAuthTokenAndUserService(twitterOauthDto, req['investorId']);

    logger.info(req, { response: { results } });
    if (results && results.twitterId && results.username) {
      await addExperience(req['investorId'] as number, { experienceType: 'connectTwitter' });
    }
    res.send(results);
  } catch (err) {
    next(err);
  }
});

twitter.post('/auth/twitter/disconnect', authMiddleware, async (req, res, next) => {
  try {
    await subtractExperiencePoints(req['investorId'] as number, 'twitter');
    await subtractInviteTaskPoints(req['investorId'] as number, 'twitter');
    const results = await twitterDisconnectUserService(req['investorId']);
    logger.info(req, { response: { results } });
    res.send(results);
  } catch (err) {
    next(err);
  }
});
