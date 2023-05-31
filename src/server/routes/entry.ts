import { Router } from 'express';
import { bodyValidator } from '../helpers';
import { confirmLogin, retrySendVerificationCode, sendVerificationCode } from '../services/2fa';
import { entryLogin, entrySignUp, entryRefreshToken, getEntryUrl } from '../services/entry';
import { verify2FAAccessToken } from '../services/entry/jwt';
import { sendPhoneVerificationCode, verifyPhoneEntryService } from '../services/entry/phoneEntryService';
import { LoginConfirm2FADto } from '../types/dto/2fa/LoginConfirmDto';
import { Login2FADto } from '../types/dto/2fa/LoginDto';
import { EntryTypesEnum } from '../types/dto/entry';
import { ConfirmTokenDto, PhoneVerificationDto } from '../types/dto/entry/phoneEntryDto';
import { RefreshEntryDto } from '../types/dto/entry/refreshDto';
import { EmailVerificationDto } from './../types/dto/entry/emailEntryDto';
import { Logger } from '../helpers/dataDogLogger';
import { AuthenticationError, BadRequestError, BadRequestTypes } from '../errors';
import { EntryFlowEnum } from '../types/interfaces';
import { registrationEmailConfirmEntryService } from '../services/entry/emailEntryService';
import { entryValidator } from '../helpers/entryValidator';
const dataDogLogger = new Logger();

export const entry = Router();

// registration flow
entry.post('/entry/registration/:entryType', async (req, res, next) => {
  try {
    if (
      !req.params.entryType ||
      !Object.values(EntryTypesEnum).includes(req.params.entryType as unknown as EntryTypesEnum)
    ) {
      throw new BadRequestError({
        errorCode: BadRequestTypes.NotValidDataProvided.errorCode,
        message: 'Wrong parameter',
      });
    }

    const validatedBody = await entryValidator(req.params.entryType as EntryTypesEnum, req.body, EntryFlowEnum.Create);

    const result = await entrySignUp(req.params.entryType as EntryTypesEnum, validatedBody);
    dataDogLogger.info(req, { result });
    res.send(result);
  } catch (error) {
    dataDogLogger.error(req, { error });
    next(error);
  }
});

// verification flow
entry.post('/entry/verify/email', async (req, res, next) => {
  try {
    const validatedBody = await bodyValidator(EmailVerificationDto, req.body);

    const result = await registrationEmailConfirmEntryService(validatedBody);

    dataDogLogger.info(req, { result });
    res.send(result);
  } catch (error) {
    dataDogLogger.error(req, { error });
    next(error);
  }
});

entry.post('/entry/verify/phone/retry', async (req, res, next) => {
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

entry.post('/entry/verify/phone', async (req, res, next) => {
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

// 2fa flow
entry.post('/entry/2fa/login', async (req, res, next) => {
  try {
    const validatedLogin2FADtoData = await bodyValidator(Login2FADto, req.body);
    const { investorId } = verify2FAAccessToken(validatedLogin2FADtoData.twoFactorAuthToken);
    if (!investorId) throw new AuthenticationError('wrong token');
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
    if (!investorId) throw new AuthenticationError('wrong token');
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
    if (!investorId) throw new AuthenticationError('wrong token');
    await retrySendVerificationCode(investorId);
    dataDogLogger.info(req, { success: true });
    res.send({ success: true });
  } catch (error) {
    dataDogLogger.error(req, { error });
    next(error);
  }
});

// refresh token flow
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

// get social entry url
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

// login flow
entry.post('/entry/login/:entryType', async (req, res, next) => {
  try {
    if (
      !req.params.entryType ||
      !Object.values(EntryTypesEnum).includes(req.params.entryType as unknown as EntryTypesEnum)
    ) {
      throw new BadRequestError({
        errorCode: BadRequestTypes.NotValidDataProvided.errorCode,
        message: 'Wrong parameter',
      });
    }

    const validatedBody = await entryValidator(req.params.entryType as EntryTypesEnum, req.body, EntryFlowEnum.Login);

    const result = await entryLogin(req.params.entryType as EntryTypesEnum, validatedBody);
    dataDogLogger.info(req, { result });
    res.send(result);
  } catch (error) {
    dataDogLogger.error(req, { error });
    next(error);
  }
});
