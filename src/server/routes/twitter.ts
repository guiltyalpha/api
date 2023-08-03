import { Router } from 'express';
import { twitterApiService } from '../services/apis/twitterApiService';
import { Logger } from '../helpers/dataDogLogger';
import { BadRequestError, BadRequestErrorKeys } from '../errors';
const dataDogLogger = new Logger();

export const twitter = Router();

twitter.get('/twitter/check-username', async (req, res, next) => {
  try {
    if (!req.query.username) throw new BadRequestError(BadRequestErrorKeys.NotValidDataProvided, 'Invalid username');

    const userId = await twitterApiService.fetchTwitterIdByUsername(req.query.username as string);

    if (!userId) throw new BadRequestError(BadRequestErrorKeys.NotValidDataProvided, 'Invalid username');

    dataDogLogger.info(req, { response: { success: true } });
    res.send({ success: true });
  } catch (error) {
    next(error);
  }
});
