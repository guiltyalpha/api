import express from 'express';
import { getInvestorFull, claimReferralTokens } from '../services/investor';

export const investor = express.Router();

investor.get('/investor', async (req, res, next) => {
  try {
    const investor = await getInvestorFull(6);
    res.send(investor);
  } catch (err) {
    next(err);
  }
});

investor.put('/claim-referral-tokens', async (req, res, next) => {
  try {
    const response = await claimReferralTokens(6);
    res.send(response);
  } catch (err) {
    next(err);
  }
});
