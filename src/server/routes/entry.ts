import { Router } from 'express';
import { bodyValidator } from '../helpers';
import { confirmLogin, retrySendVerificationCode, sendVerificationCode } from '../services/2fa';
import { entryLogin, entrySignUp, entryRefreshToken, getEntryUrl } from '../services/entry';
import { verify2FAAccessToken } from '../services/entry/jwt';
import { sendPhoneVerificationCode, verifyPhoneEntryService } from '../services/entry/phoneEntryService';
import { LoginConfirm2FADto } from '../../db/types/interfaces/2fa/LoginConfirmDto';
import { Login2FADto } from '../../db/types/interfaces/2fa/LoginDto';
import { EntryTypesEnum } from '../../db/types/interfaces/entry';
import { ConfirmTokenDto, PhoneVerificationDto } from '../../db/types/interfaces/entry/phoneEntryDto';
import { RefreshEntryDto } from '../../db/types/interfaces/entry/refreshDto';
import { EmailVerificationDto } from '../../db/types/interfaces/entry/emailEntryDto';
import { Logger } from '../helpers/dataDogLogger';
import { BadRequestError, BadRequestErrorKeys, ForbiddenError, ForbiddenErrorKeys } from '../errors';
import { EntryFlowEnum } from '../../db/types/interfaces/interface-index';
import { registrationEmailConfirmEntryService } from '../services/entry/emailEntryService';
import { entryValidator } from '../helpers/entryValidator';
import { addExperience } from '../services/experience';
import { ExperienceTaskType } from '../../db/types/interfaces/ExperienceDto';
const dataDogLogger = new Logger();

export const entry = Router();

// verification flow
entry.get('/entry/test', async (req, res, next) => {
  try {
    console.log('---------------');
    await addExperience(req['investorId'], { experienceType: 'dailyLogin' });
    res.send(true);
  } catch (error) {
    next(error);
  }
});

// registration flow
entry.post('/entry/registration/:entryType', async (req, res, next) => {
  try {
    if (
      !req.params.entryType ||
      !Object.values(EntryTypesEnum).includes(req.params.entryType as unknown as EntryTypesEnum)
    ) {
      throw new BadRequestError(BadRequestErrorKeys.NotValidDataProvided);
    }

    const validatedBody = await entryValidator(req.params.entryType as EntryTypesEnum, req.body, EntryFlowEnum.Create);

    const result = await entrySignUp(req.params.entryType as EntryTypesEnum, validatedBody);
    dataDogLogger.info(req, { response: { result } });

    if (result && result.investorId) {
      const entryType = (req.params.entryType.charAt(0).toUpperCase() + req.params.entryType.slice(1)) as
        | 'Twitter'
        | 'Google'
        | 'Wallet'
        | 'Discord';
      const experienceTaskType: ExperienceTaskType = `registerWith${entryType}`;

      await addExperience(result.investorId, {
        experienceType: experienceTaskType,
      });
    }

    res.send(result);
  } catch (error) {
    next(error);
  }
});

// verification flow
entry.post('/entry/verify/email', async (req, res, next) => {
  try {
    const validatedBody = await bodyValidator(EmailVerificationDto, req.body);

    const result = await registrationEmailConfirmEntryService(validatedBody);

    dataDogLogger.info(req, { response: { result } });
    if (result && 'investorId' in result && result.investorId) {
      await addExperience(result.investorId, {
        experienceType: 'registerWithEmail',
      });
    }
    res.send(result);
  } catch (error) {
    next(error);
  }
});

entry.post('/entry/verify/phone/retry', async (req, res, next) => {
  try {
    const validatedBody = await bodyValidator(ConfirmTokenDto, req.body);
    const result = await sendPhoneVerificationCode(validatedBody);
    dataDogLogger.info(req, { response: { result } });
    res.send(result);
  } catch (error) {
    next(error);
  }
});

entry.post('/entry/verify/phone', async (req, res, next) => {
  try {
    const validatedBody = await bodyValidator(PhoneVerificationDto, req.body);
    const result = await verifyPhoneEntryService(validatedBody);
    dataDogLogger.info(req, { response: { result } });
    if (result && 'investorId' in result && result.investorId) {
      await addExperience(result.investorId, {
        experienceType: 'registerWithPhone',
      });
    }
    res.send(result);
  } catch (error) {
    next(error);
  }
});

// 2fa flow
entry.post('/entry/2fa/login', async (req, res, next) => {
  try {
    const validatedLogin2FADtoData = await bodyValidator(Login2FADto, req.body);
    const { investorId } = verify2FAAccessToken(validatedLogin2FADtoData.twoFactorAuthToken);
    if (!investorId) throw new ForbiddenError(ForbiddenErrorKeys.TokenIsNotValid);
    await sendVerificationCode(investorId);
    dataDogLogger.info(req, { response: { success: true } });
    res.send({ success: true });
  } catch (error) {
    next(error);
  }
});

entry.post('/entry/2fa/confirm', async (req, res, next) => {
  try {
    const validatedConfirm2FADtoData = await bodyValidator(LoginConfirm2FADto, req.body);
    const { investorId } = verify2FAAccessToken(validatedConfirm2FADtoData.twoFactorAuthToken);
    if (!investorId) throw new ForbiddenError(ForbiddenErrorKeys.TokenIsNotValid);
    const result = await confirmLogin(investorId, validatedConfirm2FADtoData.code);
    dataDogLogger.info(req, { response: { result } });
    res.send(result);
  } catch (error) {
    next(error);
  }
});

entry.post('/entry/2fa/retry', async (req, res, next) => {
  try {
    const validatedLogin2FADtoData = await bodyValidator(Login2FADto, req.body);
    const { investorId } = verify2FAAccessToken(validatedLogin2FADtoData.twoFactorAuthToken);
    if (!investorId) throw new ForbiddenError(ForbiddenErrorKeys.TokenIsNotValid);
    await retrySendVerificationCode(investorId);
    dataDogLogger.info(req, { response: { success: true } });
    res.send({ success: true });
  } catch (error) {
    next(error);
  }
});

// refresh token flow
entry.post('/entry/refresh-token', async (req, res, next) => {
  try {
    const validatedConfirm2FADtoData = await bodyValidator(RefreshEntryDto, req.body);

    const result = await entryRefreshToken(validatedConfirm2FADtoData);
    dataDogLogger.info(req, { response: { result } });
    res.send(result);
  } catch (error) {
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
      throw new BadRequestError(BadRequestErrorKeys.NotValidDataProvided, 'Wrong parameter');
    }

    const result = await getEntryUrl(req.params.entryType as EntryTypesEnum);
    dataDogLogger.info(req, { response: { result } });
    res.send(result);
  } catch (error) {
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
      throw new BadRequestError(BadRequestErrorKeys.NotValidDataProvided);
    }

    const validatedBody = await entryValidator(req.params.entryType as EntryTypesEnum, req.body, EntryFlowEnum.Login);

    const result = await entryLogin(req.params.entryType as EntryTypesEnum, validatedBody);
    dataDogLogger.info(req, { response: { result } });
    addExperience(result.investorId, { experienceType: 'dailyLogin' });

    res.send(result);
  } catch (error) {
    next(error);
  }
});
