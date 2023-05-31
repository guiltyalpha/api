import { Router } from 'express';

import { bodyValidator } from '../../helpers';
import { authMiddleware } from '../../middlewares/authValidating';
import {
  twitterGetAuthTokenAndUserService,
  twitterGetLoginUrlService,
  twitterDisconnectUserService,
} from '../../services/socialAuth/twitter';
import { TwitterEntryDto } from '../../types/dto/entry/twitterDto';
import { Logger } from '../../helpers/dataDogLogger';
const dataDogLogger = new Logger();

export const twitter = Router();

twitter.get('/login', async (req, res, next) => {
  try {
    const authObject = await twitterGetLoginUrlService();
    dataDogLogger.info(req, { authObject });
    res.send(authObject);
  } catch (err) {
    dataDogLogger.error(req, { err });
    next(err);
  }
});

twitter.post('/token', authMiddleware, async (req, res, next) => {
  try {
    const twitterOauthDto = await bodyValidator(TwitterEntryDto, req.body);

    const results = await twitterGetAuthTokenAndUserService(twitterOauthDto, req['investorId']);
    dataDogLogger.info(req, { results });
    res.send(results);
  } catch (err) {
    dataDogLogger.error(req, { err });
    next(err);
  }
});

twitter.post('/disconnect', authMiddleware, async (req, res, next) => {
  try {
    const results = await twitterDisconnectUserService(req['investorId']);
    dataDogLogger.info(req, { results });
    res.send(results);
  } catch (err) {
    dataDogLogger.error(req, { err });
    next(err);
  }
});
