import express from 'express';

import { bodyValidator } from '../helpers';
import { authMiddleware } from '../middlewares/authValidating';
import {
  confirmConnect2FA,
  confirmDisconnect2FA,
  connect2FA,
  retrySendVerificationCode,
  sendVerificationCode,
} from '../services/2fa';
import { Confirm2FADto } from '../../db/types/interfaces/2fa/ConfirmDto';
import { Connect2FADto } from '../../db/types/interfaces/2fa/Connect2FADto';
import { RequestLogger } from '../services/logger';
import { addExperience, subtractExperiencePoints } from '../services/experience';
const logger = new RequestLogger();

export const twoFactorAuth = express.Router();

twoFactorAuth.post('/2fa/connect', authMiddleware, async (req, res, next) => {
  try {
    const validatedConnect2FADtoData = await bodyValidator(Connect2FADto, req.body);
    await connect2FA(req['investorId'] as number, validatedConnect2FADtoData.phoneNumber);
    logger.info(req, { response: { success: true } });
    res.send({ success: true });
  } catch (err) {
    next(err);
  }
});

twoFactorAuth.post('/2fa/connect/confirm', authMiddleware, async (req, res, next) => {
  try {
    const validatedConfirm2FADtoData = await bodyValidator(Confirm2FADto, req.body);
    const result = await confirmConnect2FA(req['investorId'] as number, validatedConfirm2FADtoData.code);
    logger.info(req, { response: { result } });
    await addExperience(req['investorId'] as number, {
      experienceType: 'connect2fa',
    });
    res.send(result);
  } catch (err) {
    next(err);
  }
});

twoFactorAuth.post('/2fa/retry', authMiddleware, async (req, res, next) => {
  try {
    await retrySendVerificationCode(req['investorId']);
    logger.info(req, { response: { success: true } });
    res.send({ success: true });
  } catch (err) {
    next(err);
  }
});

twoFactorAuth.post('/2fa/disconnect', authMiddleware, async (req, res, next) => {
  try {
    await sendVerificationCode(req['investorId'] as number);
    logger.info(req, { response: { success: true } });
    res.send({ success: true });
  } catch (err) {
    next(err);
  }
});

twoFactorAuth.post('/2fa/disconnect/confirm', authMiddleware, async (req, res, next) => {
  try {
    await subtractExperiencePoints(req['investorId'] as number, '2fa');
    const validated2FADtoData = await bodyValidator(Confirm2FADto, req.body);
    await confirmDisconnect2FA(req['investorId'] as number, validated2FADtoData.code);
    logger.info(req, { response: { success: true } });
    res.send({ success: true });
  } catch (err) {
    next(err);
  }
});
