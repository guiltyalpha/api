import express from 'express';
import { bodyValidator } from '../../shared/helpers/bodyValidator';
import { resendResetPasswordVerificationCode, sendResetPasswordVerificationCode } from '../services/resetEmailPassword';
import { ResetPasswordVerificationResend, ResetPasswordVerificationSend } from '../types/dto/entry/resetPasswordDto';

export const resetPassword = express.Router();

resetPassword.post('/reset-password/verification-send', async (req, res, next) => {
  try {
    const validatedBody = await bodyValidator(ResetPasswordVerificationSend, req.body);
    const result = await sendResetPasswordVerificationCode(validatedBody);
    res.send(result);
  } catch (err) {
    next(err);
  }
});

resetPassword.post('/reset-password/verification-resend', async (req, res, next) => {
  try {
    const validatedBody = await bodyValidator(ResetPasswordVerificationResend, req.body);
    const result = await resendResetPasswordVerificationCode(validatedBody);
    res.send(result);
  } catch (err) {
    next(err);
  }
});
