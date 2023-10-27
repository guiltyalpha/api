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
import { RequestLogger } from '../services/logger';
import { BadRequestError, BadRequestErrorKeys, ForbiddenError, ForbiddenErrorKeys } from '../errors';
import { EntryFlowEnum } from '../../db/types/interfaces/interface-index';
import { registrationEmailConfirmEntryService } from '../services/entry/emailEntryService';
import { entryValidator, getUpperCaseEntryType } from '../helpers/entryValidator';
import { addExperience } from '../services/experience';
import { ExperienceTaskType } from '../../db/types/interfaces/ExperienceDto';
const logger = new RequestLogger();

export const entry = Router();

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
    logger.info(req, { response: { result } });

    if (result && result.flow === 'create' && result.investorId) {
      const upperCaseEntryType = getUpperCaseEntryType(req.params.entryType as EntryTypesEnum);
      const experienceTaskType: ExperienceTaskType = `registerWith${upperCaseEntryType}`;
      addExperience(result.investorId, { experienceType: experienceTaskType });
    } else if (result && result.investorId) {
      addExperience(result.investorId, { experienceType: 'dailyLogin' });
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

    logger.info(req, { response: { result } });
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
    logger.info(req, { response: { result } });
    res.send(result);
  } catch (error) {
    next(error);
  }
});

entry.post('/entry/verify/phone', async (req, res, next) => {
  try {
    const validatedBody = await bodyValidator(PhoneVerificationDto, req.body);
    const result = await verifyPhoneEntryService(validatedBody);
    logger.info(req, { response: { result } });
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
    logger.info(req, { response: { success: true } });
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
    logger.info(req, { response: { result } });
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
    logger.info(req, { response: { success: true } });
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
    logger.info(req, { response: { result } });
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
    logger.info(req, { response: { result } });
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
    logger.info(req, { response: { result } });

    if (result.flow === 'create' && result.investorId) {
      const upperCaseEntryType = getUpperCaseEntryType(req.params.entryType as EntryTypesEnum);
      const experienceTaskType: ExperienceTaskType = `registerWith${upperCaseEntryType}`;
      addExperience(result.investorId, { experienceType: experienceTaskType });
    } else {
      addExperience(result.investorId, { experienceType: 'dailyLogin' });
    }
    res.send(result);
  } catch (error) {
    next(error);
  }
});
