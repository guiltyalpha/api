import { Router } from 'express';
import { bodyValidator } from '../helpers';
import { confirmLogin, retrySendVerificationCode, sendVerificationCode } from '../services/2fa';
import {
  entryLogin,
  entrySignUp,
  entryConfirmRegistrationAction,
  entryRefreshToken,
  entryRegistrationAction,
  getEntryUrl,
} from '../services/entry';
import { checkEmailVerificationStatus } from '../services/entry/emailEntryService';
import { verify2FAAccessToken } from '../services/entry/jwt';
import { sendPhoneVerificationCode, verifyPhoneEntryService } from '../services/entry/phoneEntryService';
import { LoginConfirm2FADto } from '../types/dto/2fa/LoginConfirmDto';
import { Login2FADto } from '../types/dto/2fa/LoginDto';
import { EntryTypesEnum } from '../types/dto/entry';
import { DiscordEntryDto } from '../types/dto/entry/discordDto';
import { GoogleEntryDto } from '../types/dto/entry/googleDto';
import {
  ConfirmTokenDto,
  PhoneEntryDto,
  PhoneRegistrationDto,
  PhoneVerificationDto,
} from '../types/dto/entry/phoneEntryDto';
import { RefreshEntryDto } from '../types/dto/entry/refreshDto';
import { TwitterEntryDto } from '../types/dto/entry/twitterDto';
import { EmailEntryDto, EmailRegistrationDto, EmailUserVerificationTokenDto } from './../types/dto/entry/emailEntryDto';
import { Logger } from '../helpers/dataDogLogger';
const dataDogLogger = new Logger();

export const entry = Router();

entry.post('/entry/2fa/login', async (req, res, next) => {
  try {
    const validatedLogin2FADtoData = await bodyValidator(Login2FADto, req.body);
    const { investorId } = verify2FAAccessToken(validatedLogin2FADtoData.twoFactorAuthToken);
    if (!investorId) throw new Error('wrong token');
    await sendVerificationCode(investorId);
    dataDogLogger.info(req, { success: true });
    res.send({ success: true });
  } catch (error) {
    dataDogLogger.error(req, { error });
    next(error);
  }
});

entry.post('/entry/2fa/confirm', async (req, res, next) => {
  try {
    const validatedConfirm2FADtoData = await bodyValidator(LoginConfirm2FADto, req.body);
    const { investorId } = verify2FAAccessToken(validatedConfirm2FADtoData.twoFactorAuthToken);
    if (!investorId) throw new Error('wrong token');
    const result = await confirmLogin(investorId, validatedConfirm2FADtoData.code);
    dataDogLogger.info(req, { result });
    res.send(result);
  } catch (error) {
    dataDogLogger.error(req, { error });
    next(error);
  }
});

entry.post('/entry/2fa/retry', async (req, res, next) => {
  try {
    const validatedLogin2FADtoData = await bodyValidator(Login2FADto, req.body);
    const { investorId } = verify2FAAccessToken(validatedLogin2FADtoData.twoFactorAuthToken);
    if (!investorId) throw new Error('wrong token');
    await retrySendVerificationCode(investorId);
    dataDogLogger.info(req, { success: true });
    res.send({ success: true });
  } catch (error) {
    dataDogLogger.error(req, { error });
    next(error);
  }
});

entry.post('/entry/refresh-token', async (req, res, next) => {
  try {
    const validatedConfirm2FADtoData = await bodyValidator(RefreshEntryDto, req.body);

    const result = await entryRefreshToken(validatedConfirm2FADtoData);
    dataDogLogger.info(req, { result });
    res.send(result);
  } catch (error) {
    dataDogLogger.error(req, { error });
    next(error);
  }
});

entry.get('/entry/:entryType', async (req, res, next) => {
  try {
    if (
      !req.params.entryType ||
      !Object.values(EntryTypesEnum).includes(req.params.entryType as unknown as EntryTypesEnum)
    ) {
      throw new Error('Wrong parameter');
    }

    const result = await getEntryUrl(req.params.entryType as EntryTypesEnum);
    dataDogLogger.info(req, { result });
    res.send(result);
  } catch (error) {
    dataDogLogger.error(req, { error });
    next(error);
  }
});

entry.post('/entry/registration-email', async (req, res, next) => {
  try {
    const validatedBody = await bodyValidator(EmailRegistrationDto, req.body);
    const result = await entryRegistrationAction(validatedBody);
    dataDogLogger.info(req, { result });
    res.send(result);
  } catch (error) {
    dataDogLogger.error(req, { error });
    next(error);
  }
});

entry.post('/entry/registration-phone', async (req, res, next) => {
  try {
    const validatedBody = await bodyValidator(PhoneRegistrationDto, req.body);
    const result = await entryRegistrationAction(validatedBody);
    dataDogLogger.info(req, { result });
    res.send(result);
  } catch (error) {
    dataDogLogger.error(req, { error });
    next(error);
  }
});

entry.post('/entry/verify-phone/retry', async (req, res, next) => {
  try {
    const validatedBody = await bodyValidator(ConfirmTokenDto, req.body);
    const result = await sendPhoneVerificationCode(validatedBody);
    dataDogLogger.info(req, { result });
    res.send(result);
  } catch (error) {
    dataDogLogger.error(req, { error });
    next(error);
  }
});

entry.post('/entry/registration-email/verification-status', async (req, res, next) => {
  try {
    const validatedBody = await bodyValidator(EmailUserVerificationTokenDto, req.body);
    const result = await checkEmailVerificationStatus(validatedBody);
    dataDogLogger.info(req, { result });
    res.send(result);
  } catch (error) {
    dataDogLogger.error(req, { error });
    next(error);
  }
});

entry.post('/entry/verify-phone', async (req, res, next) => {
  try {
    const validatedBody = await bodyValidator(PhoneVerificationDto, req.body);
    const result = await verifyPhoneEntryService(validatedBody);
    dataDogLogger.info(req, { result });
    res.send(result);
  } catch (error) {
    dataDogLogger.error(req, { error });
    next(error);
  }
});

entry.get('/entry/verify-email/:emailToken', async (req, res, next) => {
  try {
    const result = await entryConfirmRegistrationAction(req.params.emailToken);
    dataDogLogger.info(req, { result });
    res.send(result);
  } catch (error) {
    dataDogLogger.error(req, { error });
    next(error);
  }
});

entry.post('/entry/login/:entryType', async (req, res, next) => {
  try {
    if (
      !req.params.entryType ||
      !Object.values(EntryTypesEnum).includes(req.params.entryType as unknown as EntryTypesEnum)
    ) {
      throw new Error('Wrong parameter');
    }

    const validatedBody = await validatorHelper(req.params.entryType as EntryTypesEnum, req.body);

    const result = await entryLogin(req.params.entryType as EntryTypesEnum, validatedBody);
    dataDogLogger.info(req, { result });
    res.send(result);
  } catch (error) {
    dataDogLogger.error(req, { error });
    next(error);
  }
});

entry.post('/entry/signUp/:entryType', async (req, res, next) => {
  try {
    if (
      !req.params.entryType ||
      !Object.values(EntryTypesEnum).includes(req.params.entryType as unknown as EntryTypesEnum)
    ) {
      throw new Error('Wrong parameter');
    }

    const validatedBody = await validatorHelper(req.params.entryType as EntryTypesEnum, req.body);

    const result = await entrySignUp(req.params.entryType as EntryTypesEnum, validatedBody);
    dataDogLogger.info(req, { result });
    res.send(result);
  } catch (error) {
    dataDogLogger.error(req, { error });
    next(error);
  }
});

const validatorHelper = (entryType: EntryTypesEnum, body) => {
  switch (entryType) {
    case EntryTypesEnum.Twitter:
      return bodyValidator(TwitterEntryDto, body);
    case EntryTypesEnum.Discord:
      return bodyValidator(DiscordEntryDto, body);
    case EntryTypesEnum.Google:
      return bodyValidator(GoogleEntryDto, body);
    case EntryTypesEnum.Email:
      return bodyValidator(EmailEntryDto, body);
    case EntryTypesEnum.Phone:
      return bodyValidator(PhoneEntryDto, body);

    default:
      throw new Error(`entryType: ${entryType} is not implemented`);
  }
};
