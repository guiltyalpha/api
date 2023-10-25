import express from 'express';
import { getPartners } from '../services/partner';
import { RequestLogger } from '../services/logger';
import { getRewardsByInvestor } from '../services/profiles';

const logger = new RequestLogger();

export const profile = express.Router();

profile.get('/profiles/rewards', async (req, res, next) => {
  try {
    const rewards = await getRewardsByInvestor();
    console.log(rewards);
    logger.info(req, { response: { rewards } });
    res.send(rewards);
  } catch (err) {
    console.log(err);
    next(err);
  }
});

profile.get('/profiles/quests', async (req, res, next) => {
  try {
    const partners = await getPartners();
    logger.info(req, { response: { partners } });
    res.send(partners);
  } catch (err) {
    next(err);
  }
});
