import express from 'express';
import { authMiddleware } from '../middlewares/authValidating';

import { getLoyaltyProjectsStatistics, getLoyaltyProjectStatistics } from '../services/loyaltyProjecs';

export const loyalty = express.Router();

loyalty.get('/loyalty-projects-statistics', authMiddleware, async (req, res, next) => {
  try {
    const result = await getLoyaltyProjectsStatistics();
    res.send(result);
  } catch (err) {
    next(err);
  }
});

loyalty.get('/loyalty-projects-statistics/:link', authMiddleware, async (req, res, next) => {
  try {
    const projectLinkTitle = req.params.link;

    if (!projectLinkTitle) throw new Error('no link');

    const result = await getLoyaltyProjectStatistics(projectLinkTitle);
    res.send(result);
    res.send();
  } catch (err) {
    next(err);
  }
});
