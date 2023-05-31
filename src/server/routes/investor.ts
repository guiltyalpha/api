import { Router } from 'express';
import { bodyValidator } from '../helpers';
import { authMiddleware } from '../middlewares/authValidating';
import { sendVerificationCode } from '../services/2fa';
import {
  updateInvestor,
  claimReferralProfit,
  deleteInvestor,
  deletingInvestorWith2FA,
  getInvestorAnalyticsInfo,
  getInvestorProfileInfo,
} from '../services/investor';
import { Confirm2FADto } from '../types/dto/2fa/ConfirmDto';
import { DeleteInvestorDto, UpdateInvestorDto } from '../types/dto/InvestorDto';
import { userNameValidating } from '../middlewares/usernameValidating';
import { getReferralStats } from '../services/referral/referralProfile';
import { getInvestorPartnerProjects } from '../services/loyalty/partnerProject';
import { Logger } from '../helpers/dataDogLogger';
const dataDogLogger = new Logger();

export const investor = Router();

investor.get('/investor/analytics', authMiddleware, async (req, res, next) => {
  try {
    const result = await getInvestorAnalyticsInfo(req['investorId']);
    dataDogLogger.info(req, { result });
    res.send(result);
  } catch (error) {
    dataDogLogger.error(req, { error });
    next(error);
  }
});

investor.get('/investor/profile', authMiddleware, async (req, res, next) => {
  try {
    const result = await getInvestorProfileInfo(req['investorId']);
    dataDogLogger.info(req, { result });
    res.send(result);
  } catch (error) {
    dataDogLogger.error(req, { error });
    next(error);
  }
});

investor.get('/investor/referral', authMiddleware, async (req, res, next) => {
  try {
    const result = await getReferralStats(req['investorId']);
    dataDogLogger.info(req, { result });
    res.send(result);
  } catch (error) {
    dataDogLogger.error(req, { error });
    next(error);
  }
});

investor.post('/investor/referral/claim', authMiddleware, async (req, res, next) => {
  try {
    const response = await claimReferralProfit(req['investorId']);
    dataDogLogger.info(req, { response });
    res.send(response);
  } catch (err) {
    dataDogLogger.error(req, { err });
    next(err);
  }
});

investor.get('/investor/partner-projects', authMiddleware, async (req, res, next) => {
  try {
    const investorId = req['investorId'];

    const result = await getInvestorPartnerProjects(investorId);
    dataDogLogger.info(req, { result });
    res.send(result);
  } catch (error) {
    dataDogLogger.error(req, { error });
    next(error);
  }
});

investor.put('/investor', authMiddleware, userNameValidating, async (req, res, next) => {
  try {
    const validatedInvestorDtoData = await bodyValidator(UpdateInvestorDto, req.body);

    await updateInvestor(req['investorId'], validatedInvestorDtoData);
    dataDogLogger.info(req, { success: true });
    res.send({ success: true });
  } catch (error) {
    dataDogLogger.error(req, { error });
    next(error);
  }
});

investor.delete('/investor', authMiddleware, async (req, res, next) => {
  try {
    const validatedInvestorDtoData = await bodyValidator(DeleteInvestorDto, req.body);
    await deleteInvestor(req['investorId'], validatedInvestorDtoData.deleteToken);
    dataDogLogger.info(req, { success: true });
    res.send({ success: true });
  } catch (error) {
    dataDogLogger.error(req, { error });
    next(error);
  }
});

investor.post('/investor/2fa/removing-code', authMiddleware, async (req, res, next) => {
  try {
    await sendVerificationCode(req['investorId'] as number);
    dataDogLogger.info(req, { success: true });
    res.send({ success: true });
  } catch (error) {
    dataDogLogger.error(req, { error });
    next(error);
  }
});

investor.post('/investor/2fa/removing-confirm', authMiddleware, async (req, res, next) => {
  try {
    const validatedInvestorDtoData = await bodyValidator(Confirm2FADto, req.body);
    const response = await deletingInvestorWith2FA(req['investorId'] as number, validatedInvestorDtoData.code);
    dataDogLogger.info(req, { response });
    res.send(response);
  } catch (error) {
    dataDogLogger.error(req, { error });
    next(error);
  }
});
