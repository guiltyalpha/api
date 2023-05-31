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
import { Confirm2FADto } from '../types/dto/2fa/ConfirmDto';
import { Connect2FADto } from '../types/dto/2fa/Connect2FADto';
import { Logger } from '../helpers/dataDogLogger';
const dataDogLogger = new Logger();

export const twoFactorAuth = express.Router();

twoFactorAuth.post('/2fa/connect', authMiddleware, async (req, res, next) => {
  try {
    const validatedConnect2FADtoData = await bodyValidator(Connect2FADto, req.body);
    await connect2FA(req['investorId'] as number, validatedConnect2FADtoData.phoneNumber);
    dataDogLogger.info(req, { success: true });
    res.send({ success: true });
  } catch (err) {
    dataDogLogger.error(req, { err });
    next(err);
  }
});

twoFactorAuth.post('/2fa/connect/confirm', authMiddleware, async (req, res, next) => {
  try {
    const validatedConfirm2FADtoData = await bodyValidator(Confirm2FADto, req.body);
    const result = await confirmConnect2FA(req['investorId'] as number, validatedConfirm2FADtoData.code);
    dataDogLogger.info(req, { result });
    res.send(result);
  } catch (err) {
    dataDogLogger.error(req, { err });
    next(err);
  }
});

twoFactorAuth.post('/2fa/retry', authMiddleware, async (req, res, next) => {
  try {
    await retrySendVerificationCode(req['investorId']);
    dataDogLogger.info(req, { success: true });
    res.send({ success: true });
  } catch (err) {
    dataDogLogger.error(req, { err });
    next(err);
  }
});

twoFactorAuth.post('/2fa/disconnect', authMiddleware, async (req, res, next) => {
  try {
    await sendVerificationCode(req['investorId'] as number);
    dataDogLogger.info(req, { success: true });
    res.send({ success: true });
  } catch (err) {
    dataDogLogger.error(req, { err });
    next(err);
  }
});

twoFactorAuth.post('/2fa/disconnect/confirm', authMiddleware, async (req, res, next) => {
  try {
    const validated2FADtoData = await bodyValidator(Confirm2FADto, req.body);
    await confirmDisconnect2FA(req['investorId'] as number, validated2FADtoData.code);
    dataDogLogger.info(req, { success: true });
    res.send({ success: true });
  } catch (err) {
    dataDogLogger.error(req, { err });
    next(err);
  }
});
