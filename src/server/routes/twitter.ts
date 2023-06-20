import { Router } from 'express';
import { twitterApiService } from '../../shared/services/apis/twitter/twitterApiService';
import { Logger } from '../helpers/dataDogLogger';
const dataDogLogger = new Logger();

export const twitter = Router();

twitter.get('/twitter/check-username', async (req, res, next) => {
  try {
    if (!req.query.username) throw new Error('Invalid username');

    const userId = await twitterApiService.fetchTwitterIdByUsername(req.query.username as string);

    if (!userId) throw new Error('Invalid username');

    dataDogLogger.info(req, { response: { success: true } });
    res.send({ success: true });
  } catch (error) {
    next(error);
  }
});
