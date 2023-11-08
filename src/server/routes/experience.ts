import express from 'express';
import { RequestLogger } from '../services/logger';
import { authMiddleware } from '../middlewares/authValidating';
import { claimDailyVisitExperiece, mintProfile } from '../services/experience';

const logger = new RequestLogger();
export const experience = express.Router();

experience.get('/experience/claim-daily-visit', authMiddleware, async (req, res, next) => {
  try {
    const investorId = req['investorId'] as number;
    const result = await claimDailyVisitExperiece(investorId);
    res.send(result);
  } catch (err) {
    next(err);
  }
});

experience.post('/experience/level/mint', authMiddleware, async (req, res, next) => {
  try {
    const investorId = req['investorId'] as number;
    const result = await mintProfile(investorId);
    res.send(result);
  } catch (err) {
    next(err);
  }
});
