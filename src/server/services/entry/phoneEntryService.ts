import { PhoneEntryDto } from '../../types/dto/entry/phoneEntryDto';
import { phoneUserModel } from '../../../db/models/phoneUserModel';
import { BadRequestError, BadRequestTypes } from '../../../shared/errors/BadRequestError';
import bcrypt from 'bcrypt';
import { logger } from '../../../shared/logger';
const log = logger(__filename);
import { signPhoneToken } from './jwt';
import { twilioApiService } from '../../../shared/services/apis/twilioApiService';

export const registrationPhoneEntryService = async (phoneEntryDto: PhoneEntryDto) => {
  const isAlreadyRegistered = await phoneUserModel.getByPhone(phoneEntryDto.phone);

  if (isAlreadyRegistered) throw new BadRequestError(BadRequestTypes.UserWithEmailAlreadyExist);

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
