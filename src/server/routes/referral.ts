import { Router } from 'express';
import { getRepository } from 'typeorm';
import { Investor } from '../../db/entity/Investor';

import { addReferral, getReferalInfo, getReferalInfobyCode, createReferalInfo } from '../services/referral';

export const referral = Router();

referral.post('/referral/:code', async (req, res, next) => {
  try {
    const code = req.params.code;
    const investorId = 6; // TODO CHANGE ON AUTH USER

    if (!code) throw new Error('no code');

    const investorRefInfo = await getReferalInfo(investorId);

    if (investorRefInfo.referrer) throw new Error('already have referrer');

    const referrerRefInfo = await getReferalInfobyCode(code);
    if (!referrerRefInfo) throw new Error('wrong code');

    await addReferral(referrerRefInfo, investorRefInfo);

    res.send({ success: true });
  } catch (error) {
    next(error);
  }
});
