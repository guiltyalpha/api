import express from 'express';
import { getDashboard } from '../services/dashboard';

export const dashboard = express.Router();

dashboard.get('/dashboard', async (req, res, next) => {
  try {
    const result = await getDashboard();

    res.send(result);
  } catch (err) {
    next(err);
  }
});
