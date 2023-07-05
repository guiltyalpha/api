import { Router } from 'express';

import { bodyValidator } from '../helpers';
import { authMiddleware } from '../middlewares/authValidating';
import { AddReferralDto } from '../types/dto/ReferralDto';
import { becomeReferral, getReferralProfile } from '../services/referral/referralProfile';
import { Logger } from '../helpers/dataDogLogger';
import { taskProgressModel } from '../../db/models';
const dataDogLogger = new Logger();

export const referral = Router();

referral.post('/referral', authMiddleware, async (req, res, next) => {
  try {
    const validatedAddReferralDtoData = await bodyValidator(AddReferralDto, req.body);

    await becomeReferral(validatedAddReferralDtoData.code, req['investorId']);

    dataDogLogger.info(req, { response: { success: true } });
    res.send({ success: true });
  } catch (error) {
    next(error);
  }
});

referral.post('/questReferral', authMiddleware, async (req, res, next) => {
  try {
    const validatedAddReferralDtoData = await bodyValidator(AddReferralDto, req.body);
    const inviterTaskProgress = await taskProgressModel.addInvitedInvestor(
      validatedAddReferralDtoData.code,
      req['investorId'],
    );

    const referralProfile = await getReferralProfile(inviterTaskProgress.investorId);
    dataDogLogger.info(req, { inviterTaskProgress, referralProfile, investorId: req['investorId'] });
    await becomeReferral(referralProfile.referralCode, req['investorId']);

    dataDogLogger.info(req, { response: { success: true } });
    res.send({ success: true });
  } catch (error) {
    next(error);
  }
});
