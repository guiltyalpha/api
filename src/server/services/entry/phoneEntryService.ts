import {
  ConfirmTokenDto,
  PhoneEntryDto,
  PhoneRegistrationDto,
  PhoneVerificationDto,
} from '../../types/dto/entry/phoneEntryDto';
import { phoneUserModel } from '../../../db/models/phoneUserModel';
import { AuthenticationError, BadRequestError, BadRequestTypes } from '../../errors';
import bcrypt from 'bcrypt';
import { logger } from '../../../shared/logger';
const log = logger(__filename);
import { generate2FAEntryResponse, generateEntryResponse, signPhoneToken, verifyPhoneToken } from './jwt';
import { twilioApiService } from '../apis/twilioApiService';
import { createInvestor } from '../investor';
import { EntryFlowEnum } from '../../types/interfaces';
import { phoneHider } from '../../helpers/phoneHider';
import { referralInfoModel } from '../../../db/models';
import { addReferrerProfile } from '../referral/referralProfile';
import { Investor } from '../../../db/entity';
import { InvestorModel } from '../../../db/models/investorModel';

export const registrationPhoneEntryService = async (phoneEntryDto: PhoneRegistrationDto) => {
  let phoneUser = await phoneUserModel.getByPhone(phoneEntryDto.phone);

<<<<<<< HEAD
=======
  if (phoneUser && phoneUser.confirmed) {
    throw new BadRequestError(BadRequestTypes.UserAlreadyExist);
  }
  const investor = await createInvestor();
  log.info(`create investor and referral profile  ${investor.id}`);
>>>>>>> 135610f6 (Release preparation)
  if (!phoneUser) {
    const password = await bcrypt.hash(phoneEntryDto.password, 10);
    phoneUser = await phoneUserModel.create({
      investorId: investor.id,
      phone: phoneEntryDto.phone,
      password,
    });
  } else if (phoneUser && phoneUser.confirmed) {
    throw new BadRequestError(BadRequestTypes.UserAlreadyExist);
  }
  log.info(`created new account via phone number, phoneUserId: ${phoneUser.id}`);
  const phoneSingToken = signPhoneToken(phoneUser.id);
  log.info(`send verification code to phoneUserId: ${phoneUser.id}`);
  const referral = await addReferrerProfile(phoneEntryDto.referralCode, String(investor.id));
  log.info(`join referral profile to referrer ${investor.id}`);
  if (referral !== 'Referral was successfully joined') {
    throw new BadRequestError({ errorCode: 400, message: referral });
  }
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
  if (!phoneUser?.investorId) {
    log.info(`unable find investor for phoneUserId: ${phoneUserId}`);
    return { success: false };
  }
  if (phoneUser && !phoneUser.confirmed) {
    const verification = await twilioApiService.fetchVerified(phoneUser?.phone, phoneVerificationDto.code);
    if (verification.status !== 'approved') {
      return { success: false };
    }

    phoneUser.confirmed = true;
    await phoneUserModel.update(phoneUser);
    log.info(`created investor: ${phoneUser.investorId} for phoneUserId: ${phoneUserId}`);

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
