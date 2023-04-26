import * as bcrypt from 'bcrypt';
import { emailUserModel } from '../../../db/models/emailUserModel';
import { BadRequestError, BadRequestTypes } from '../../../shared/errors/BadRequestError';
import { logger } from '../../../shared/logger';
import { sendGridApiService } from '../../../shared/services/apis/sendGridApiService';
import { getConfig } from '../../config';
import {
  EmailEntryDto,
  EmailRegistrationDto,
  EmailUserVerificationTokenDto,
} from '../../types/dto/entry/emailEntryDto';
import { createInvestor } from '../investor';
import { signEmailToken, verifyEmailToken, signEmailRegistrationToken, verifyEmailRegistrationToken } from './jwt';
import { generate2FAEntryResponse, generateEntryResponse } from './jwt';
import { EntryFlowEnum } from '../../types/interfaces';
import { AuthenticationError } from '../../../shared/errors/authenticationError';
import { referralInfoModel } from '../../../db/models';
import { googleUserModel } from '../../../db/models/googleUserModel';

const { FRONTEND_DOMAIN } = getConfig();

const log = logger(__filename);

export const registrationEmailEntryService = async (emailEntryDto: EmailRegistrationDto) => {
  const referrerRefInfo = await referralInfoModel.getbyCode(emailEntryDto.referralCode);
  if (emailEntryDto.referralCode != '' && !referrerRefInfo) {
    throw new BadRequestError(BadRequestTypes.WrongReferrerCode);
  }

  let emailUser = await emailUserModel.getByEmail(emailEntryDto.email);

  if (emailUser && emailUser.confirmed) {
    throw new BadRequestError(BadRequestTypes.UserAlreadyExist);
  }

  const googleUser = await googleUserModel.getByEmail(emailEntryDto.email);
  if (googleUser) {
    throw new BadRequestError(BadRequestTypes.UserAlreadyExist);
  }
  if (!emailUser) {
    const password = await bcrypt.hash(emailEntryDto.password, 10);
    emailUser = await emailUserModel.create({
      email: emailEntryDto.email,
      password,
    });
  }

  log.info(`create new account via email, emailUserId: ${emailUser.id}`);
  const emailSingToken = signEmailToken(emailUser.id);
  const confirmToken = signEmailRegistrationToken(emailUser.id);
  log.info(`send verification email to investor: ${emailUser.id}`);
  try {
    await sendGridApiService.sendToken(
      emailEntryDto.email,
      emailSingToken,
      FRONTEND_DOMAIN,
      emailEntryDto.referralCode,
    );
    return {
      // confirmToken is used in /entry/registration-email/verification-status
      confirmToken,
      flow: 'create',
      email: emailEntryDto.email,
    };
  } catch (error) {
    log.error(error, `ERROR with sending verification email, investor: ${emailUser.id}`);
  }
};

export const loginEmailEntryService = async (emailEntryDto: EmailEntryDto) => {
  const existedEmailUser = await emailUserModel.getByEmail(emailEntryDto.email);

  if (existedEmailUser && existedEmailUser.investor && existedEmailUser.investorId) {
    const isPasswordMatch = await bcrypt.compare(emailEntryDto.password, existedEmailUser.password);
    if (isPasswordMatch && existedEmailUser.investor.twoFactorAuth?.confirmed) {
      return generate2FAEntryResponse(
        existedEmailUser.investorId,
        '', // TODO: username not exist, refactor generate function
        existedEmailUser.investor.twoFactorAuth.phoneNumber,
      );
    }

    if (isPasswordMatch) {
      return generateEntryResponse(existedEmailUser.investorId, EntryFlowEnum.Login);
    }
  }

  throw new AuthenticationError('Bad login or password');
};

export const registrationEmailConfirmEntryService = async (emailToken: string | undefined) => {
  if (!emailToken) return { success: false };
  const { emailUserId } = verifyEmailToken(emailToken);

  const emailUser = await emailUserModel.getOneById(emailUserId);

  if (emailUser && !emailUser.confirmed) {
    const investor = await createInvestor();
    emailUser.confirmed = true;
    emailUser.investor = investor;
    emailUser.investorId = investor.id;
    await emailUserModel.update(emailUser);
    log.info(`created investor: ${investor.id} for emailUserId: ${emailUserId}`);
    return { success: true };
  } else {
    log.error(`email user with id ${emailUserId} not found`);
    return { success: false };
  }
};

export const checkEmailVerificationStatus = async (data: EmailUserVerificationTokenDto) => {
  if (!data) {
    throw new BadRequestError(BadRequestTypes.CodeIsNotValid);
  }

  let emailUserId;
  if (data.confirmToken) {
    const { emailUserId: userId } = verifyEmailRegistrationToken(data.confirmToken);
    emailUserId = userId;
  } else if (data.emailToken) {
    const { emailUserId: userId } = verifyEmailToken(data.emailToken);
    emailUserId = userId;
  } else {
    throw new BadRequestError(BadRequestTypes.CodeIsNotValid);
  }

  const emailUser = await emailUserModel.getOneById(emailUserId);

  if (!emailUser) {
    throw new BadRequestError(BadRequestTypes.UserWithEmailDoesNotExist);
  }

  if (emailUser && emailUser.confirmed && emailUser.investor && emailUser.investorId) {
    return {
      isVerified: true,
      ...generateEntryResponse(emailUser.investorId, EntryFlowEnum.Create),
    };
  } else {
    return { isVerified: false };
  }
};

const checkIsRegistered = async (email: string) => {
  const emailUser = await emailUserModel.getByEmail(email);
  const gmailUser = await googleUserModel.getByEmail(email);
  return !!emailUser || !!gmailUser;
};
