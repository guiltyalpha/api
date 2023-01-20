import { Router } from 'express';

import { referralInfoModel } from '../../db/models/referralInfoModel';
import { bodyValidator } from '../../shared/helpers/bodyValidator';
import { authMiddleware } from '../middlewares/authValidating';
import { AddReferralDto } from '../types/dto/ReferralDto';

export const referral = Router();

referral.post('/referral', authMiddleware, async (req, res, next) => {
  try {
    const validatedAddReferralDtoData = await bodyValidator(AddReferralDto, req.body);

    const investorRefInfo = await referralInfoModel.getByInvestorId(req['investorId']);

    if (investorRefInfo.referrer || investorRefInfo.referrals) throw new Error('already have referrer');

    const referrerRefInfo = await referralInfoModel.getbyCode(validatedAddReferralDtoData.code);
    if (!referrerRefInfo) throw new Error('wrong code');

    await referralInfoModel.addReferral(referrerRefInfo, investorRefInfo);

    res.send({ success: true });
  } catch (error) {
    next(error);
  }
});
