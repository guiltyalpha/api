import express from 'express';
import { getLoyaltyProjects, getLoyaltyProject } from '../services/loyaltyProject';

export const loyaltyEvent = express.Router();

loyaltyEvent.get('/loyalty-projects', async (req, res, next) => {
  try {
    // ad
    const events = await getLoyaltyProjects(req['wallet']);
    res.send(events);
  } catch (err) {
    next(err);
  }
});

loyaltyEvent.get('/loyalty-project/:link', async (req, res, next) => {
  try {
    const projectLinkTitle = req.params.link;

    if (!projectLinkTitle) throw new Error('no link');

    const loyaltyProject = await getLoyaltyProject(projectLinkTitle, req['wallet']);

    res.send(loyaltyProject);
  } catch (err) {
    next(err);
  }
});
