import { Router } from 'express';
import { bodyValidator } from '../../helpers';
import { authMiddleware } from '../../middlewares/authValidating';
import { RequestLogger } from '../../services/logger';
import { addExperience, subtractExperiencePoints } from '../../services/experience';
import { googleApiService } from '../../services/apis/googleApiService';
import { GoogleEntryDto } from '../../../db/types/interfaces/entry/googleDto';
import { googleDisconnectUserService } from '../../services/socialAuth/google';
const logger = new RequestLogger();

export const google = Router();

google.get('/auth/google/connect', async (req, res, next) => {
  try {
    const authObject = googleApiService.getAuthUrl();
    logger.info(req, { response: { authObject } });
    res.send(authObject);
  } catch (err) {
    next(err);
  }
});

google.post('/auth/google/confirm', authMiddleware, async (req, res, next) => {
  try {
    const googleOauthDto = await bodyValidator(GoogleEntryDto, req.body);

    const results = await googleApiService.googleGetAuthTokenAndUserService(googleOauthDto, req['investorId']);

    logger.info(req, { response: { results } });
    if (results && results.googleId && results.email) {
      await addExperience(req['investorId'] as number, { experienceType: 'registerWithGoogle' });
    }
    res.send(results);
  } catch (err) {
    next(err);
  }
});

google.post('/auth/google/disconnect', authMiddleware, async (req, res, next) => {
  try {
    await subtractExperiencePoints(req['investorId'] as number, 'google');
    const results = await googleDisconnectUserService(req['investorId']);
    logger.info(req, { response: { results } });
    res.send(results);
  } catch (err) {
    next(err);
  }
});
