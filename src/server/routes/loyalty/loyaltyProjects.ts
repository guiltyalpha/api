import express from 'express';
import { authMiddleware } from '../../middlewares/authValidating';
import { getLoyaltyProjects, getLoyaltyProject } from '../../services/loyalty/loyaltyProject';
import { getLoyaltyProjectsScoreboard } from '../../services/loyalty/loyaltyProjectScoreboard';

export const loyaltyProject = express.Router();

loyaltyProject.get('/loyalty-projects', authMiddleware, async (req, res, next) => {
  try {
    const events = await getLoyaltyProjects(req['wallet']);
    res.send(events);
  } catch (err) {
    next(err);
  }
});

loyaltyProject.get('/loyalty-project/:link', authMiddleware, async (req, res, next) => {
  try {
    const projectLinkTitle = req.params.link;
    const language = req.header('language');
    if (!projectLinkTitle) throw new Error('no link');

    const loyaltyProject = await getLoyaltyProject(projectLinkTitle, req['wallet'], language);

    res.send(loyaltyProject);
  } catch (err) {
    next(err);
  }
});

loyaltyProject.get('/loyalty-project/:link/scoreboard', authMiddleware, async (req, res, next) => {
  try {
    const projectLinkTitle = req.params.link;

    if (!projectLinkTitle) throw new Error('no link');

    const loyaltyProjectsScoreboard = await getLoyaltyProjectsScoreboard(projectLinkTitle, req['wallet']);

    res.send(loyaltyProjectsScoreboard);
  } catch (err) {
    next(err);
  }
});
