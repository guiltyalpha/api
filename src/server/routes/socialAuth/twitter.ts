import { Router } from 'express';

import { bodyValidator } from '../../../shared/helpers/bodyValidator';
import { authMiddleware } from '../../middlewares/authValidating';
import {
  twitterGetAuthTokenAndUserService,
  twitterGetLoginUrlService,
  twitterDisconnectUserService,
} from '../../services/socialAuth/twitter';
import { TwitterEntryDto } from '../../types/dto/entry/twitterDto';

export const twitter = Router();

twitter.get('/login', async (req, res, next) => {
  try {
    const authObject = await twitterGetLoginUrlService();

    res.send(authObject);
  } catch (err) {
    next(err);
  }
});

twitter.post('/token', authMiddleware, async (req, res, next) => {
  try {
    const twitterOauthDto = await bodyValidator(TwitterEntryDto, req.body);

    const results = await twitterGetAuthTokenAndUserService(twitterOauthDto, req['investorId']);

    res.send(results);
  } catch (err) {
    next(err);
  }
});

twitter.post('/disconnect', authMiddleware, async (req, res, next) => {
  try {
    const results = await twitterDisconnectUserService(req['investorId']);

    res.send(results);
  } catch (err) {
    next(err);
  }
});
