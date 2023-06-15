import { Router } from 'express';

import { bodyValidator } from '../helpers';
import { authMiddleware } from '../middlewares/authValidating';
import { AddReferralDto } from '../types/dto/ReferralDto';
import { becomeReferral } from '../services/referral/referralProfile';
import { Logger } from '../helpers/dataDogLogger';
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
