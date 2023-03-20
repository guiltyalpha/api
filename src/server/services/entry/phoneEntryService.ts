import { PhoneEntryDto, PhoneVerificationDto } from '../../types/dto/entry/phoneEntryDto';
import { phoneUserModel } from '../../../db/models/phoneUserModel';
import { BadRequestError, BadRequestTypes } from '../../../shared/errors/BadRequestError';
import bcrypt from 'bcrypt';
import { logger } from '../../../shared/logger';
const log = logger(__filename);
import { generateEntryResponse, signPhoneToken, verifyPhoneToken } from './jwt';
import { twilioApiService } from '../../../shared/services/apis/twilioApiService';
import { createInvestor } from '../investor';
import { EntryFlowEnum } from '../../types/interfaces';

export const registrationPhoneEntryService = async (phoneEntryDto: PhoneEntryDto) => {
  const isAlreadyRegistered = await phoneUserModel.getByPhone(phoneEntryDto.phone);

  if (isAlreadyRegistered) throw new BadRequestError(BadRequestTypes.UserAlreadyExist);

  const password = await bcrypt.hash(phoneEntryDto.password, 10);
  const phoneUser = await phoneUserModel.create({
    phone: phoneEntryDto.phone,
    password,
  });

  log.info(`created new account via phone number, phoneUserId: ${phoneUser.id}`);
  const phoneSingToken = signPhoneToken(phoneUser.id);
  log.info(`send verification code to phoneUserId: ${phoneUser.id}`);
  try {
    await twilioApiService.sendCode(phoneUser.phone);
    return {
      confirmToken: phoneSingToken,
      entryUsername: phoneUser.phone,
      flow: 'create',
      phoneNumber: phoneUser.phone,
    };
  } catch (error) {
    log.error(error, `ERROR with sending verification code, phoneUserId: ${phoneUser.id}`);
  }
};

export const verifyPhoneEntryService = async (phoneVerificationDto: PhoneVerificationDto) => {
  console.log('xxx')
  if (!phoneVerificationDto) {
    return { success: false };
  }

  const { phoneUserId } = verifyPhoneToken(phoneVerificationDto.confirmToken);
  const phoneUser = await phoneUserModel.getOneById(phoneUserId);
  console.log('222')

  if (phoneUser) {
    const verification = await twilioApiService.fetchVerified(phoneUser?.phone, phoneVerificationDto.code);
    console.log('xxxx=======')
    console.log(verification);

    if (verification.status !== 'approved') {
      return { success: false };
    }

    const investor = await createInvestor();
    phoneUser.confirmed = true;
    phoneUser.investor = investor;
    phoneUser.investorId = investor.id;
    await phoneUserModel.update(phoneUser);
    log.info(`created investor: ${investor.id} for phoneUserId: ${phoneUserId}`);

    return generateEntryResponse(phoneUser.investorId, 'create' as EntryFlowEnum, phoneUser.phone);
  }

  if (!phoneUser) {
    log.error(`phone user with id ${phoneUserId} not found`);
  }
  return { success: false };
};
