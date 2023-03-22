import { emailUserModel } from '../../db/models/emailUserModel';
import { phoneUserModel } from '../../db/models/phoneUserModel';

import { BadRequestError, BadRequestTypes } from '../../shared/errors/BadRequestError';
import { twilioApiService } from '../../shared/services/apis/twilioApiService';
import { phoneHider } from '../helpers/phoneHider';
import { ResetPasswordVerificationResend, ResetPasswordVerificationSend } from '../types/dto/entry/resetPasswordDto';
import { signResetPasswordToken, verifyResetPasswordToken } from './entry/jwt';

export const sendResetPasswordVerificationCode = async (data: ResetPasswordVerificationSend) => {
  if (data.type === 'phone' && data.phone) {
    twilioApiService.sendCode(data.phone);
    const phoneUser = await phoneUserModel.getByPhone(data.phone);
    if (!phoneUser) {
      throw new BadRequestError(BadRequestTypes.UserDoesNotExist);
    }

    return {
      confirmToken: signResetPasswordToken(phoneUser.id, data.type),
      flow: 'reset',
      phone: phoneHider(data.phone),
      type: 'phone',
    };
  } else if (data.type === 'email' && data.email) {
    twilioApiService.sendCodeToEmail(data.email);
    const emailUser = await emailUserModel.getByEmail(data.email);
    if (!emailUser) {
      throw new BadRequestError(BadRequestTypes.UserDoesNotExist);
    }

    return {
      confirmToken: signResetPasswordToken(emailUser.id, data.type),
      flow: 'reset',
      email: data.email,
      type: 'email',
    };
  }
};

export const resendResetPasswordVerificationCode = async (data: ResetPasswordVerificationResend) => {
  if (data.type === 'phone') {
    const { userId } = verifyResetPasswordToken(data.confirmToken);
    const phoneUser = await phoneUserModel.getOneById(userId);
    if (!phoneUser) {
      throw new BadRequestError(BadRequestTypes.UserDoesNotExist);
    }

    twilioApiService.sendCode(phoneUser.phone);

    return {
      confirmToken: signResetPasswordToken(phoneUser.id, data.type),
      flow: 'reset',
      phone: phoneHider(phoneUser.phone),
      type: 'phone',
    };
  } else if (data.type === 'email') {
    // TODO: email code here
  }
};
