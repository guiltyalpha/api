import { investor } from './../../routes/investor';
import * as bcrypt from 'bcrypt';
import { emailUserModel } from '../../../db/models/emailUserModel';
import { BadRequestError, BadRequestTypes } from '../../../shared/errors/BadRequestError';
import { logger } from '../../../shared/logger';
import { sendGridApiService } from '../../../shared/services/apis/sendGridApiService';
import { getConfig } from '../../config';
import { EmailEntryDto } from '../../types/dto/entry/emailDto';
import { createInvestor } from '../investor';
import { signEmailToken, verifyEmailToken } from './jwt';

const { FORNTEND_DOMAIN } = getConfig();

const log = logger(__filename);

export const registrationEntryService = async (emailEntryDto: EmailEntryDto) => {
  const isAlreadyRegistered = await checkIsRegistered(emailEntryDto.email);

  if (isAlreadyRegistered) throw new BadRequestError(BadRequestTypes.UserWithEmailAlreadyExist);

  const password = await bcrypt.hash(emailEntryDto.password, 10);
  const emailUser = await emailUserModel.create({
    email: emailEntryDto.email,
    password,
  });
  log.info(`create new accuount via email, emailUserId: ${emailUser.id}`);
  const emailSingToken = signEmailToken(emailUser.id);
  log.info(`send verification email to investor: ${emailUser.id}`);
  try {
    await sendGridApiService.sendEmail(emailEntryDto.email, emailSingToken);
  } catch (error) {
    log.error(error, `ERROR with sending verification email, investor: ${emailUser.id}`);
  }
};

export const registrationConfirmEntryService = async (emailToken: string | undefined) => {
  if (!emailToken) return FORNTEND_DOMAIN;
  const { emailUserId } = verifyEmailToken(emailToken);

  const emailUser = await emailUserModel.getOneById(emailUserId);

  if (emailUser && !emailUser.confirmed) {
    const investor = await createInvestor();
    emailUser.confirmed = true;
    emailUser.investor = investor;
    await emailUserModel.update(emailUser);
    log.info(`created investor: ${investor.id} for emailUserId: ${emailUserId}`);
    return FORNTEND_DOMAIN + '/login';
  }

  if (!emailUser) {
    log.error(`email user with id ${emailUserId} not found`);
  }
  return FORNTEND_DOMAIN;
};

const checkIsRegistered = async (email: string) => {
  const emailUser = await emailUserModel.getByEmail(email);
  return !!emailUser;
};
