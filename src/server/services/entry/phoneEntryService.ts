import {
  ConfirmTokenDto,
  PhoneEntryDto,
  PhoneRegistrationDto,
  PhoneVerificationDto,
} from '../../types/dto/entry/phoneEntryDto';
import { phoneUserModel } from '../../../db/models/phoneUserModel';
import { BadRequestError, BadRequestTypes } from '../../../shared/errors/BadRequestError';
import bcrypt from 'bcrypt';
import { logger } from '../../../shared/logger';
const log = logger(__filename);
import { generate2FAEntryResponse, generateEntryResponse, signPhoneToken, verifyPhoneToken } from './jwt';
import { twilioApiService } from '../../../shared/services/apis/twilioApiService';
import { createInvestor } from '../investor';
import { EntryFlowEnum } from '../../types/interfaces';
import { AuthenticationError } from '../../../shared/errors';
import { phoneHider } from '../../helpers/phoneHider';
import { referralInfoModel } from '../../../db/models';

export const registrationPhoneEntryService = async (phoneEntryDto: PhoneRegistrationDto) => {
  const referrerRefInfo = await referralInfoModel.getbyCode(phoneEntryDto.referralCode);
  if (phoneEntryDto.referralCode != '' && !referrerRefInfo) {
    throw new BadRequestError(BadRequestTypes.WrongReferrerCode);
  }
  let phoneUser = await phoneUserModel.getByPhone(phoneEntryDto.phone);

  if (!phoneUser) {
    const password = await bcrypt.hash(phoneEntryDto.password, 10);
    phoneUser = await phoneUserModel.create({
      phone: phoneEntryDto.phone,
      password,
    });
  } else if (phoneUser && phoneUser.confirmed) {
    throw new BadRequestError(BadRequestTypes.UserAlreadyExist);
  }

  log.info(`created new account via phone number, phoneUserId: ${phoneUser.id}`);
  const phoneSingToken = signPhoneToken(phoneUser.id);
  log.info(`send verification code to phoneUserId: ${phoneUser.id}`);
  try {
    await twilioApiService.sendCode(phoneUser.phone);
    return {
      confirmToken: phoneSingToken,
      flow: 'create',
      phoneNumber: phoneHider(phoneUser.phone),
    };
  } catch (error) {
    log.error(error, `ERROR with sending verification code, phoneUserId: ${phoneUser.id}`);
  }
};

export const verifyPhoneEntryService = async (phoneVerificationDto: PhoneVerificationDto) => {
  if (!phoneVerificationDto) {
    return { success: false };
  }

  const { phoneUserId } = verifyPhoneToken(phoneVerificationDto.confirmToken);
  const phoneUser = await phoneUserModel.getOneById(phoneUserId);

  if (phoneUser && !phoneUser.confirmed) {
    const verification = await twilioApiService.fetchVerified(phoneUser?.phone, phoneVerificationDto.code);
    if (verification.status !== 'approved') {
      return { success: false };
    }

    const investor = await createInvestor();
    phoneUser.confirmed = true;
    phoneUser.investor = investor;
    phoneUser.investorId = investor.id;
    await phoneUserModel.update(phoneUser);
    log.info(`created investor: ${investor.id} for phoneUserId: ${phoneUserId}`);

    return generateEntryResponse(phoneUser.investorId, 'create' as EntryFlowEnum);
  }

  if (!phoneUser) {
    log.error(`phone user with id ${phoneUserId} not found`);
  }
  return { success: false };
};

export const loginPhoneEntryService = async (phoneEntryDto: PhoneEntryDto) => {
  const existedPhoneUser = await phoneUserModel.getByPhone(phoneEntryDto.phone);

  if (existedPhoneUser && existedPhoneUser.investor && existedPhoneUser.investorId) {
    const isPasswordMatch = await bcrypt.compare(phoneEntryDto.password, existedPhoneUser.password);
    if (isPasswordMatch && existedPhoneUser.investor.twoFactorAuth?.confirmed) {
      return generate2FAEntryResponse(
        existedPhoneUser.investorId,
        '', // TODO: username not exist, refactor generate function
        existedPhoneUser.investor.twoFactorAuth.phoneNumber,
      );
    }

    if (isPasswordMatch) {
      return generateEntryResponse(existedPhoneUser.investorId, EntryFlowEnum.Login);
    }
  }

  throw new AuthenticationError('Bad login or password');
};

export const sendPhoneVerificationCode = async (confirmToken: ConfirmTokenDto) => {
  const { phoneUserId } = verifyPhoneToken(confirmToken.confirmToken);
  const phoneUser = await phoneUserModel.getOneById(phoneUserId);
  if (phoneUser && phoneUser.phone) {
    await twilioApiService.sendCode(phoneUser.phone);
    const confirmToken = signPhoneToken(phoneUserId);
    return {
      confirmToken,
      flow: 'create',
      phoneNumber: phoneHider(phoneUser.phone),
    };
  } else {
    throw new BadRequestError(BadRequestTypes.CodeIsNotValid);
  }
};
