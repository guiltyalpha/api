import express from 'express';
import { authMiddleware } from '../middlewares/authValidating';
import { getLoyaltyProjects, getLoyaltyProject } from '../services/loyalty/loyaltyProject';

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

    if (!projectLinkTitle) throw new Error('no link');

    const loyaltyProject = await getLoyaltyProject(projectLinkTitle, req['wallet']);

    res.send(loyaltyProject);
  } catch (err) {
    next(err);
  }
});
