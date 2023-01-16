import { Router } from 'express';

import { referralInfoModel } from '../../db/models/referralInfoModel';
import { authMiddleware } from '../middlewares/authValidating';

export const referral = Router();

referral.post('/referral/:code', authMiddleware, async (req, res, next) => {
  try {
    const code = req.params.code;

    if (!code) throw new Error('no code');

    const investorRefInfo = await referralInfoModel.getByInvestorId(req['investorId']);

    if (investorRefInfo.referrer || investorRefInfo.referrals) throw new Error('already have referrer');

    const referrerRefInfo = await referralInfoModel.getbyCode(code);
    if (!referrerRefInfo) throw new Error('wrong code');

    await referralInfoModel.addReferral(referrerRefInfo, investorRefInfo);

    res.send({ success: true });
  } catch (error) {
    next(error);
  }
});
