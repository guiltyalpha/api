import express from 'express';
import { RequestLogger } from '../services/logger';
import { authMiddleware } from '../middlewares/authValidating';
import { claimDailyVisitExperiece, mintExperienceLevel, verifyExperienceLevel } from '../services/experience';

const logger = new RequestLogger();
export const experience = express.Router();

experience.post('/experience/claim-daily-visit', authMiddleware, async (req, res, next) => {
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
    const result = await mintExperienceLevel(investorId);
    res.send(result);
  } catch (err) {
    next(err);
  }
});

// assign level 1 to investor
experience.post('/experience/level/verify', authMiddleware, async (req, res, next) => {
  try {
    const investorId = req['investorId'] as number;
    const result = await verifyExperienceLevel(investorId);
    res.send({
      isProfileMinted: result,
    });
  } catch (err) {
    next(err);
  }
});
