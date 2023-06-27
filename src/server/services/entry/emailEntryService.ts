import * as bcrypt from 'bcrypt';
import { emailUserModel } from '../../../db/models/emailUserModel';
import { BadRequestError, BadRequestTypes, AuthenticationError } from '../../errors';
import { logger } from '../logger';
import { sendGridApiService } from '../apis/sendGridApiService';
import { getConfig } from '../../config';
import { EmailEntryDto, EmailRegistrationDto, EmailVerificationDto } from '../../types/dto/entry/emailEntryDto';
import { createInvestor } from '../investor';
import { signEmailToken, verifyEmailToken } from './jwt';
import { generate2FAEntryResponse, generateEntryResponse } from './jwt';
import { EntryFlowEnum } from '../../types/interfaces';
import { googleUserModel } from '../../../db/models/googleUserModel';
import { becomeReferral, validateReferralCode } from '../referral/referralProfile';

const { FRONTEND_DOMAIN } = getConfig();

const log = logger(__filename);

export const registrationEmailEntryService = async (emailEntryDto: EmailRegistrationDto) => {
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

  if (emailEntryDto.referralCode) {
    const isValidReferralCode = await validateReferralCode(emailEntryDto.referralCode);
    log.info(`check referral code`);
    if (!isValidReferralCode) {
      throw new BadRequestError({ errorCode: 400, message: BadRequestTypes.WrongReferrerCode.message });
    }
  }

  const emailSignToken = signEmailToken(emailUser.id);
  log.info(`send verification email to investor: ${emailUser.id}`);
  try {
    await sendGridApiService.sendToken(
      emailEntryDto.email,
      emailSignToken,
      FRONTEND_DOMAIN,
      emailEntryDto.referralCode,
      emailEntryDto.redirect,
    );
    return {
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

export const registrationEmailConfirmEntryService = async (emailVerificationDto: EmailVerificationDto) => {
  if (!emailVerificationDto.emailToken) return { success: false };
  const { emailUserId } = verifyEmailToken(emailVerificationDto.emailToken);

  const emailUser = await emailUserModel.getOneById(emailUserId);

  if (emailUser && !emailUser.confirmed) {
    const investor = await createInvestor();
    log.info(`create investor and referral profile  ${investor.id}`);

    if (emailVerificationDto.referralCode) {
      const referral = await becomeReferral(emailVerificationDto.referralCode, String(investor.id));
      log.info(`join referral profile to referrer ${investor.id}`);
      if (referral.message !== 'Referral was successfully joined') {
        throw new BadRequestError({ errorCode: 400, message: referral });
      }
    }

    emailUser.confirmed = true;
    emailUser.investor = investor;
    emailUser.investorId = investor.id;
    await emailUserModel.update(emailUser);
    log.info(`created investor: ${investor.id} for emailUserId: ${emailUserId}`);

    return generateEntryResponse(emailUser.investorId, EntryFlowEnum.Create);
  } else {
    log.error(`email user with id ${emailUserId} not found`);
    return { success: false };
  }
};
