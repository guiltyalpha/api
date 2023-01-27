import { Router } from 'express';

import { referralInfoModel } from '../../db/models/referralInfoModel';
import { BadRequestError, BadRequestTypes } from '../../shared/errors/BadRequestError';
import { bodyValidator } from '../../shared/helpers/bodyValidator';
import { authMiddleware } from '../middlewares/authValidating';
import { isNewReferralInvestor } from '../services/investor';
import { AddReferralDto } from '../types/dto/ReferralDto';

export const referral = Router();

referral.post('/referral', authMiddleware, async (req, res, next) => {
  try {
    const validatedAddReferralDtoData = await bodyValidator(AddReferralDto, req.body);

    const investorRefInfo = await referralInfoModel.getByInvestorId(req['investorId']);

    if (!isNewReferralInvestor(investorRefInfo.createdAt))
      throw new BadRequestError(BadRequestTypes.ExpiredReferrerAddingPeriod);

    if (investorRefInfo.referrer) throw new BadRequestError(BadRequestTypes.AlreadyHaveReferrer);

    if (investorRefInfo.referrals.length > 0) throw new BadRequestError(BadRequestTypes.AlreadyHaveReferrals);

    const referrerRefInfo = await referralInfoModel.getbyCode(validatedAddReferralDtoData.code);
    if (!referrerRefInfo) throw new BadRequestError(BadRequestTypes.WrongReferrerCode);

    if (referrerRefInfo.investorId === Number(req['investorId']))
      throw new BadRequestError(BadRequestTypes.WrongReferrerCode);
    await referralInfoModel.addReferral(referrerRefInfo, investorRefInfo);

    res.send({ success: true });
  } catch (error) {
    next(error);
  }
});
