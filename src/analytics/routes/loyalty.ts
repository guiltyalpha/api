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

// import { getRepository } from 'typeorm';
// import { LoyaltyProjectProgress } from '../../db/entity/LoyaltyProjectProgress';
// const addProgresses = async () => {
//   const loyaltyProjectProgress = {
//     loyaltyProjectId: 23,
//     earnedPoints: 3,
//     investorId: 6,
//     completedLoyaltyTasks: [
//       { body: {}, completedAt: '2022-11-22T16:22:10.452Z', loyaltyTaskId: 153 },
//       { body: {}, completedAt: '2022-11-22T16:23:10.759Z', loyaltyTaskId: 155 },
//     ],
//   };
//   await getRepository(LoyaltyProjectProgress).save(loyaltyProjectProgress);
// };
