import express from 'express';
import { Project } from '../../db/entity/Project';
import { getDashboard, getDashboardProjectsStatuses, getDashboardProjectsList } from '../services/dashboard';

export const dashboard = express.Router();

dashboard.get('/dashboard', async (req, res, next) => {
  try {
    const wallet = req.query.wallet as string;
    const network = req.query.network as Project['network'];

    if (!wallet || !network) next(new Error('no wallet or network'));

    const result = await getDashboard(wallet.toLowerCase(), network);

    res.send(result);
  } catch (err) {
    next(err);
  }
});

dashboard.get('/dashboard/projects', async (req, res, next) => {
  try {
    const wallet = req.query.wallet as string;
    const network = req.query.network as Project['network'];

    if (!wallet || !network) next(new Error('no wallet or network'));

    const result = await getDashboardProjectsList(wallet.toLowerCase(), network);

    res.send(result);
  } catch (err) {
    next(err);
  }
});

dashboard.get('/dashboard/projects/statuses', async (req, res, next) => {
  try {
    const wallet = req.query.wallet as string;
    const network = req.query.network as Project['network'];

    if (!wallet || !network) next(new Error('no wallet or network'));

    const result = await getDashboardProjectsStatuses(wallet.toLowerCase(), network);

    res.send(result);
  } catch (err) {
    next(err);
  }
});
