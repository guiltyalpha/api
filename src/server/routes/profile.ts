import express from 'express';
import { RequestLogger } from '../services/logger';
import { getProfileExperience, getQuestsByInvestor, getRewardsByInvestor } from '../services/profiles';
import { authMiddleware } from '../middlewares/authValidating';
import { getFilterOptions } from '../helpers/routerHelpers';
import { getExperienceHistory } from '../services/experience';
import { LoyaltyProjectStatuses } from '../../db/types/interfaces/loyalty';

const logger = new RequestLogger();

export const profile = express.Router();

profile.get('/profiles/rewards', authMiddleware, async (req, res, next) => {
  try {
    const investorId = req['investorId'] as number;
    const filterOptions = await getFilterOptions(req.query);

    // TODO: should be refactored
    if (req?.query?.status) {
      filterOptions.status = (req.query.status as string).split(',') as LoyaltyProjectStatuses[];
    }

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

    // TODO: should be refactored
    if (req?.query?.status) {
      filterOptions.status = (req.query.status as string).split(',') as LoyaltyProjectStatuses[];
    }

    const quests = await getQuestsByInvestor(investorId, filterOptions, req.query.projectType as string | undefined);
    logger.info(req, { response: { quests } });
    res.send(quests);
  } catch (err) {
    console.log(err);
    next(err);
  }
});

profile.get('/profiles/experience/history', authMiddleware, async (req, res, next) => {
  try {
    const investorId = req['investorId'] as number;

    const data = await getExperienceHistory({
      investorId,
      page: Number(req.query.page) || undefined,
      perPage: Number(req.query.per_page) || undefined,
    });

    logger.info(req, { response: { data } });
    res.send(data);
  } catch (err) {
    next(err);
  }
});

profile.get('/profiles/experiences', authMiddleware, async (req, res, next) => {
  try {
    const investorId = req['investorId'] as number;

    const result = await getProfileExperience(investorId);
    res.send(result);
  } catch (err) {
    next(err);
  }
});
