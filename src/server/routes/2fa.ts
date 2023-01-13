import express from 'express';

import { bodyValidator } from '../../shared/helpers/bodyValidator';
import { authMiddleware } from '../middlewares/authValidating';
import { confirmConnect2FA, connect2FA, sendVerificationCode } from '../services/2fa';
import { Confirm2FADto } from '../types/dto/2fa/ConfirmDto';
import { Connect2FADto } from '../types/dto/2fa/Connect2FADto';

export const twoFactorAuth = express.Router();

twoFactorAuth.post('/2fa/connect', authMiddleware, async (req, res, next) => {
  try {
    const validatedConnect2FADtoData = await bodyValidator(Connect2FADto, req.body);
    await connect2FA(req['investorId'] as number, validatedConnect2FADtoData.phoneNumber);
    res.send({ success: true });
  } catch (err) {
    next(err);
  }
});
twoFactorAuth.post('/2fa/connect/confirm', authMiddleware, async (req, res, next) => {
  try {
    const validatedConfirm2FADtoData = await bodyValidator(Confirm2FADto, req.body);
    await confirmConnect2FA(req['investorId'] as number, validatedConfirm2FADtoData.code);
    res.send({ success: true });
  } catch (err) {
    next(err);
  }
});
twoFactorAuth.post('/2fa/resend', authMiddleware, async (req, res, next) => {
  try {
    await sendVerificationCode(req['investorId']);
    res.send({ success: true });
  } catch (err) {
    next(err);
  }
});
