import { Router } from 'express';
import { bodyValidator } from '../../shared/helpers/bodyValidator';

import { authMiddleware } from '../middlewares/authValidating';
import {
  getInvestorInfo,
  updateInvestor,
  getInvestorReferralInfo,
  claimReferralTokens,
  deleteInvestor,
} from '../services/investor';
import { UpdateInvestorDto } from '../types/dto/InvestorDto';

export const investor = Router();

investor.get('/investor', authMiddleware, async (req, res) => {
  const result = await getInvestorInfo(req['investorId']);
  res.send(result);
});

investor.put('/investor', authMiddleware, async (req, res) => {
  const validatedInvestorDtoData = await bodyValidator(UpdateInvestorDto, req.body);

  await updateInvestor(req['investorId'], validatedInvestorDtoData);
  res.send({ success: true });
});

investor.get('/investor-referral', authMiddleware, async (req, res, next) => {
  try {
    const investor = await getInvestorReferralInfo(req['investorId']);
    res.send(investor);
  } catch (err) {
    next(err);
  }
});

investor.put('/claim-referral-tokens', authMiddleware, async (req, res, next) => {
  try {
    const response = await claimReferralTokens(req['investorId']);
    res.send(response);
  } catch (err) {
    next(err);
  }
});

investor.delete('/investor', authMiddleware, async (req, res) => {
  await deleteInvestor(req['investorId']);
  res.send({ success: true });
});
