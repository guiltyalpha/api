import express from 'express';
import { RequestLogger } from '../services/logger';
import { getProfileExperience, getQuestsByInvestor, getRewardsByInvestor } from '../services/profiles';
import { authMiddleware } from '../middlewares/authValidating';
import { getFilterOptions } from '../helpers/routerHelpers';
import { experienceProgressModel } from '../../db/models/experienceProgress.model';

const logger = new RequestLogger();

export const profile = express.Router();

profile.get('/profiles/rewards', authMiddleware, async (req, res, next) => {
  try {
    const investorId = req['investorId'] as number;
    const filterOptions = await getFilterOptions(req.query);
    const rewards = await getRewardsByInvestor(investorId, filterOptions, req.query.isClaimed as string | undefined);
    logger.info(req, { response: { rewards } });
    res.send(rewards);
  } catch (err) {
    next(err);
  }
});

profile.get('/profiles/quests', authMiddleware, async (req, res, next) => {
  try {
    const investorId = req['investorId'] as number;
    const filterOptions = await getFilterOptions(req.query);
    const quests = await getQuestsByInvestor(investorId, filterOptions, req.query.projectType as string | undefined);
    logger.info(req, { response: { quests } });
    res.send(quests);
  } catch (err) {
    next(err);
  }
});

profile.get('/profiles/experience/history', authMiddleware, async (req, res, next) => {
  try {
    const investorId = req['investorId'] as number;
    const experienceProgress = await experienceProgressModel.findByParams(
      {
        investorId,
      },
      ['experienceTask'],
    );

    console.log(experienceProgress);
    logger.info(req, { response: { experienceProgress } });
    res.send(experienceProgress);
  } catch (err) {
    next(err);
  }
});

profile.get('/profiles/experiences', authMiddleware, async (req, res, next) => {
  try {
    const investorId = req['investorId'] as number;

    await getProfileExperience(investorId);
    res.send({});
  } catch (err) {
    console.log(err);
    next(err);
  }
});
