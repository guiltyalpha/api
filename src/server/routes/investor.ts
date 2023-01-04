import express from 'express';
import { getInvestorFull } from '../services/investor';

export const investor = express.Router();

investor.get('/investor', async (req, res, next) => {
  try {
    const investor = await getInvestorFull(6);
    res.send(investor);
  } catch (err) {
    next(err);
  }
});

investor.get('/claim-referral-tokens', async (req, res, next) => {
  try {
    const investor = await getInvestorFull(6);
    res.send(investor);
  } catch (err) {
    next(err);
  }
});