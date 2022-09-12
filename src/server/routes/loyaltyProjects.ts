import express from 'express';
import { getLoyaltyProjects, getLoyaltyProject } from '../services/loyaltyProject';
import { updateLoyaltyProjectProgess } from '../services/LoyaltyProjectProgress';

export const loyaltyProject = express.Router();

loyaltyProject.get('/loyalty-projects', async (req, res, next) => {
  try {
    // ad
    const events = await getLoyaltyProjects(req['wallet']);
    res.send(events);
  } catch (err) {
    next(err);
  }
});

loyaltyProject.get('/loyalty-project/:link', async (req, res, next) => {
  try {
    const projectLinkTitle = req.params.link;

    if (!projectLinkTitle) throw new Error('no link');

    await updateLoyaltyProjectProgess('investor_wallet', 6, 2);
req['wallet'] = 'investor_wallet'
    const loyaltyProject = await getLoyaltyProject(projectLinkTitle, req['wallet']);

    res.send(loyaltyProject);
  } catch (err) {
    next(err);
  }
});
