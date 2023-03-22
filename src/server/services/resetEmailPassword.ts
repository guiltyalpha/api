import { emailUserModel } from '../../db/models/emailUserModel';
import { phoneUserModel } from '../../db/models/phoneUserModel';

import { BadRequestError, BadRequestTypes } from '../../shared/errors/BadRequestError';
import { twilioApiService } from '../../shared/services/apis/twilioApiService';
import { phoneHider } from '../helpers/phoneHider';
import {
  ResetPasswordVerificationConfirmDto,
  ResetPasswordVerificationResendDto,
  ResetPasswordVerificationSendDto,
  ResetPasswordDto,
} from '../types/dto/entry/resetPasswordDto';
import { signResetPasswordToken, verifyResetPasswordToken } from './entry/jwt';

export const sendResetPasswordVerificationCode = async (data: ResetPasswordVerificationSendDto) => {
  if ((data.type === 'phone' && data.email) || (data.type === 'email' && data.phone)) {
    throw new BadRequestError(BadRequestTypes.NotValidDataProvided);
  }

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

export const resendResetPasswordVerificationCode = async (data: ResetPasswordVerificationResendDto) => {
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

export const confirmResetPasswordVerificationCode = async (data: ResetPasswordVerificationConfirmDto) => {
  const { userId, type } = verifyResetPasswordToken(data.confirmToken);

  if (type != data.type) {
    throw new BadRequestError(BadRequestTypes.NotValidDataProvided);
  }

  if (type === 'phone') {
    const phoneUser = await phoneUserModel.getOneById(userId);

    if (!phoneUser || !phoneUser.phone) {
      throw new BadRequestError(BadRequestTypes.UserAlreadyExist);
    }

    const result = await twilioApiService.fetchVerified(phoneUser.phone, data.code);
    if (result.valid && result.status === 'approved') {
      return {
        resetToken: signResetPasswordToken(phoneUser.id, 'phone'),
        flow: 'reset',
        type: 'phone',
      };
    } else {
      throw new BadRequestError(BadRequestTypes.CodeIsNotValid);
    }
  } else if (type === 'email') {
    // TODO: email code here
  }
};

export const resetPasswordService = async (data: ResetPasswordDto) => {
  if (data.resetToken.length === 0) {
    throw new BadRequestError(BadRequestTypes.PasswordCanNotBeEmpty);
  }

  const { userId, type } = verifyResetPasswordToken(data.resetToken);

  if (type != data.type) {
    throw new BadRequestError(BadRequestTypes.NotValidDataProvided);
  }

  if (type === 'phone') {
    await phoneUserModel.setPassword(userId, data.newPassword);
    return {
      success: true,
    };
  } else if (type === 'email') {
    // TODO: email code here
  }
};
