import { Router } from 'express';

import { bodyValidator } from '../helpers';
import { authMiddleware } from '../middlewares/authValidating';
import { AddReferralDto } from '../../db/types/interfaces/ReferralDto';
import { becomeReferral, getReferralProfile } from '../services/referral/referralProfile';
import { Logger } from '../helpers/dataDogLogger';
import { investorModel, loyaltyProjectModel, taskProgressModel } from '../../db/models';
import { Investor } from '../../db/entity';
import { loyaltyProject } from './loyalty/loyaltyProjects';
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
    const investor = await investorModel.getByInvestorId(req['investorId']);
    const recentDate = new Date();
    recentDate.setMinutes(recentDate.getMinutes() - 30);

    if (investor && investor.createdAt < recentDate) {
      throw Error('You are trying to set user created more than 1 hour ago as an invite referral');
    }

    const validatedAddReferralDtoData = await bodyValidator(AddReferralDto, req.body);
    const inviterTaskProgress = await taskProgressModel.addInvitedInvestor(
      validatedAddReferralDtoData.code,
      req['investorId'],
    );

    if (!inviterTaskProgress) {
      throw Error('Invite task does not exist');
    }

    const referralProfile = await getReferralProfile(inviterTaskProgress.investorId);
    dataDogLogger.info(req, { inviterTaskProgress, referralProfile, investorId: req['investorId'] });
    await becomeReferral(referralProfile.referralCode, req['investorId']);

    const quest = await loyaltyProjectModel.getById(inviterTaskProgress.loyaltyProjectId);
    dataDogLogger.info(req, { response: { success: true, response: { questLinkTitle: quest?.linkTitle } } });
    res.send({ success: true, response: { questLinkTitle: quest?.linkTitle } });
  } catch (error) {
    next(error);
  }
});
