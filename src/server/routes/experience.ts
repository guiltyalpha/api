import express from 'express';
import { RequestLogger } from '../services/logger';
import { authMiddleware } from '../middlewares/authValidating';
import { claimDailyVisitExperiece, getConcurentLoginCount } from '../services/experience';
import { experienceTaskModel } from '../../db/models/experienceTask.model';
import { NotFoundError, NotFoundErrorKeys } from '../errors';
import { experienceProgressModel } from '../../db/models/experienceProgress.model';
import { ExperienceProgress } from '../../db/entity';

const logger = new RequestLogger();
export const experience = express.Router();

experience.get('/experience/claim-daily-visit', authMiddleware, async (req, res, next) => {
  try {
    const investorId = req['investorId'] as number;
    const result = await claimDailyVisitExperiece(investorId);
    res.send(result);
  } catch (err) {
    console.log(err);
    next(err);
  }
});
