import { Router } from 'express';

import { bodyValidator } from '../helpers';
import { authMiddleware } from '../middlewares/authValidating';
import { AddReferralDto } from '../types/dto/ReferralDto';
import { addReferrerProfile } from '../services/referral/referralProfile';

export const referral = Router();

referral.post('/referral', authMiddleware, async (req, res, next) => {
  //TODO createProfile + JOINReferral
  try {
    const validatedAddReferralDtoData = await bodyValidator(AddReferralDto, req.body);

    await addReferrerProfile(validatedAddReferralDtoData.code, req['investorId']);

    res.send({ success: true });
  } catch (error) {
    next(error);
  }
});
