import express from 'express';
import { getPartners } from '../services/partner';
import { RequestLogger } from '../services/logger';
import { getQuestsByInvestor, getRewardsByInvestor } from '../services/profiles';
import { authMiddleware } from '../middlewares/authValidating';

const logger = new RequestLogger();

export const profile = express.Router();

profile.get('/profiles/rewards', authMiddleware, async (req, res, next) => {
  try {
    const investorId = req['investorId'] as number;
    const rewards = await getRewardsByInvestor(investorId);
    logger.info(req, { response: { rewards } });
    res.send(rewards);
  } catch (err) {
    console.log(err);
    next(err);
  }
});

profile.get('/profiles/quests', authMiddleware, async (req, res, next) => {
  try {
    const investorId = req['investorId'] as number;
    const partners = await getQuestsByInvestor(investorId);
    logger.info(req, { response: { partners } });
    res.send(partners);
  } catch (err) {
    next(err);
  }
});
