import { Router } from 'express';
import { bodyValidator } from '../../shared/helpers/bodyValidator';

import { authMiddleware } from '../middlewares/authValidating';
import { sendVerificationCode } from '../services/2fa';
import {
  getInvestorInfo,
  updateInvestor,
  claimReferralTokens,
  deleteInvestor,
  deleteInvestorWith2FA,
} from '../services/investor';
import { Confirm2FADto } from '../types/dto/2fa/ConfirmDto';
import { UpdateInvestorDto } from '../types/dto/InvestorDto';

export const investor = Router();

investor.get('/investor', authMiddleware, async (req, res, next) => {
  try {
    const result = await getInvestorInfo(req['investorId']);
    res.send(result);
  } catch (error) {
    next(error);
  }
});

investor.put('/investor', authMiddleware, async (req, res, next) => {
  try {
    const validatedInvestorDtoData = await bodyValidator(UpdateInvestorDto, req.body);

    await updateInvestor(req['investorId'], validatedInvestorDtoData);
    res.send({ success: true });
  } catch (error) {
    next(error);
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

investor.delete('/investor', authMiddleware, async (req, res, next) => {
  try {
    await deleteInvestor(req['investorId']);
    res.send({ success: true });
  } catch (error) {
    next(error);
  }
});

investor.delete('/investor/2fa/code', authMiddleware, async (req, res, next) => {
  try {
    await sendVerificationCode(req['investorId'] as number);
    res.send({ success: true });
  } catch (error) {
    next(error);
  }
});

investor.delete('/investor/2fa/confirm', authMiddleware, async (req, res, next) => {
  try {
    const validatedInvestorDtoData = await bodyValidator(Confirm2FADto, req.body);
    await deleteInvestorWith2FA(req['investorId'] as number, validatedInvestorDtoData.code);
    res.send({ success: true });
  } catch (error) {
    next(error);
  }
});
