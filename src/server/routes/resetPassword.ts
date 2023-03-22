import express from 'express';
import { bodyValidator } from '../../shared/helpers/bodyValidator';
import {
  confirmResetPasswordVerificationCode,
  resendResetPasswordVerificationCode,
  sendResetPasswordVerificationCode,
  resetPasswordService,
} from '../services/resetEmailPassword';
import {
  ResetPasswordVerificationResendDto,
  ResetPasswordVerificationSendDto,
  ResetPasswordVerificationConfirmDto,
  ResetPasswordDto,
} from '../types/dto/entry/resetPasswordDto';

export const resetPassword = express.Router();

resetPassword.post('/reset-password/verification-send', async (req, res, next) => {
  try {
    const validatedBody = await bodyValidator(ResetPasswordVerificationSendDto, req.body);
    const result = await sendResetPasswordVerificationCode(validatedBody);
    res.send(result);
  } catch (err) {
    next(err);
  }
});

resetPassword.post('/reset-password/verification-resend', async (req, res, next) => {
  try {
    const validatedBody = await bodyValidator(ResetPasswordVerificationResendDto, req.body);
    const result = await resendResetPasswordVerificationCode(validatedBody);
    res.send(result);
  } catch (err) {
    next(err);
  }
});

resetPassword.post('/reset-password/verification-confirm', async (req, res, next) => {
  try {
    const validatedBody = await bodyValidator(ResetPasswordVerificationConfirmDto, req.body);
    const result = await confirmResetPasswordVerificationCode(validatedBody);
    res.send(result);
  } catch (err) {
    next(err);
  }
});

resetPassword.post('/reset-password', async (req, res, next) => {
  try {
    const validatedBody = await bodyValidator(ResetPasswordDto, req.body);
    const result = await resetPasswordService(validatedBody);
    res.send(result);
  } catch (err) {
    next(err);
  }
});
