import * as bcrypt from 'bcrypt';
import { emailUserModel } from '../../../db/models/emailUserModel';
import { BadRequestError, BadRequestTypes } from '../../../shared/errors/BadRequestError';
import { logger } from '../../../shared/logger';
import { sendGridApiService } from '../../../shared/services/apis/sendGridApiService';
import { getConfig } from '../../config';
import { EmailEntryDto } from '../../types/dto/entry/emailEntryDto';
import { createInvestor } from '../investor';
import { signEmailToken, verifyEmailToken } from './jwt';
import { generate2FAEntryResponse, generateEntryResponse } from './jwt';
import { EntryFlowEnum } from '../../types/interfaces';
import { AuthenticationError } from '../../../shared/errors/authenticationError';

const { FRONTEND_DOMAIN, APP_HOST } = getConfig();

const log = logger(__filename);

export const registrationEmailEntryService = async (emailEntryDto: EmailEntryDto) => {
  const isAlreadyRegistered = await checkIsRegistered(emailEntryDto.email);

  if (isAlreadyRegistered) throw new BadRequestError(BadRequestTypes.UserAlreadyExist);

  const password = await bcrypt.hash(emailEntryDto.password, 10);
  const emailUser = await emailUserModel.create({
    email: emailEntryDto.email,
    password,
  });
  log.info(`create new account via email, emailUserId: ${emailUser.id}`);
  const emailSingToken = signEmailToken(emailUser.id);
  log.info(`send verification email to investor: ${emailUser.id}`);
  try {
    await sendGridApiService.sendToken(emailEntryDto.email, emailSingToken, APP_HOST);
    return { confirmToken: emailSingToken };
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
        existedEmailUser.email,
        existedEmailUser.investor.twoFactorAuth.phoneNumber,
      );
    }

    if (isPasswordMatch) {
      return generateEntryResponse(existedEmailUser.investorId, EntryFlowEnum.Login, existedEmailUser.email);
    }
  }

  throw new AuthenticationError('Bad login or password');
};

export const registrationEmailConfirmEntryService = async (emailToken: string | undefined) => {
  if (!emailToken) return FRONTEND_DOMAIN;
  const { emailUserId } = verifyEmailToken(emailToken);

  const emailUser = await emailUserModel.getOneById(emailUserId);

  if (emailUser && !emailUser.confirmed) {
    const investor = await createInvestor();
    emailUser.confirmed = true;
    emailUser.investor = investor;
    emailUser.investorId = investor.id;
    await emailUserModel.update(emailUser);
    log.info(`created investor: ${investor.id} for emailUserId: ${emailUserId}`);
    return FRONTEND_DOMAIN + 'login';
  }

  if (!emailUser) {
    log.error(`email user with id ${emailUserId} not found`);
  }
  return FRONTEND_DOMAIN;
};

export const checkEmailVerificationStatus = async (emailToken: string) => {
  if (!emailToken) {
    throw new BadRequestError(BadRequestTypes.CodeIsNotValid);
  }
  const { emailUserId } = verifyEmailToken(emailToken);

  const emailUser = await emailUserModel.getOneById(emailUserId);

  if(!emailUser) {
    throw new BadRequestError(BadRequestTypes.UserWithEmailDoesNotExist)
  }
  
  if (emailUser && emailUser.confirmed && emailUser.investor && emailUser.investorId) {
    return {
      isVerified: true,
      ...generateEntryResponse(emailUser.investorId, EntryFlowEnum.Create, emailUser.email)
    }
  } else {
    return { isVerified: false }
  }
};

const checkIsRegistered = async (email: string) => {
  const emailUser = await emailUserModel.getByEmail(email);
  return !!emailUser;
};
