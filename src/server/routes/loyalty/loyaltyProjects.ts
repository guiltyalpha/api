import { Router } from 'express';

import { authMiddleware } from '../../middlewares/authValidating';
import { getLoyaltyProjects, getLoyaltyProject } from '../../services/loyalty/loyaltyProject';
import { getLoyaltyProjectsScoreboard } from '../../services/loyalty/loyaltyProjectScoreboard';

export const loyaltyProject = Router();

loyaltyProject.get('/loyalty-projects', authMiddleware, async (req, res, next) => {
  try {
    const events = await getLoyaltyProjects(req['investorId']);
    res.send(events);
  } catch (err) {
    next(err);
  }
});

loyaltyProject.get('/loyalty-project/:link', authMiddleware, async (req, res, next) => {
  try {
    const projectLinkTitle = req.params.link;

    if (!projectLinkTitle) throw new Error('no link');

    const loyaltyProject = await getLoyaltyProject(projectLinkTitle, req['investorId']);

    res.send(loyaltyProject);
  } catch (err) {
    next(err);
  }
});

loyaltyProject.get('/loyalty-project/:link/scoreboard', authMiddleware, async (req, res, next) => {
  try {
    const projectLinkTitle = req.params.link;

    if (!projectLinkTitle) throw new Error('no link');

    const loyaltyProjectsScoreboard = await getLoyaltyProjectsScoreboard(projectLinkTitle, req['investorId']);

    res.send(loyaltyProjectsScoreboard);
  } catch (err) {
    next(err);
  }
});
