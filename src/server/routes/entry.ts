import { Router } from 'express';
import { bodyValidator } from '../helpers';
import { entryLogin, entrySignUp, entryRefreshToken, getEntryUrl } from '../services/entry';
import { sendPhoneVerificationCode, verifyPhoneEntryService } from '../services/entry/phoneEntryService';
import { EntryTypesEnum } from '../../db/types/interfaces/entry';
import { ConfirmTokenDto, PhoneVerificationDto } from '../../db/types/interfaces/entry/phoneEntryDto';
import { RefreshEntryDto } from '../../db/types/interfaces/entry/refreshDto';
import { EmailVerificationDto } from '../../db/types/interfaces/entry/emailEntryDto';
import { RequestLogger } from '../services/logger';
import { BadRequestError, BadRequestErrorKeys } from '../errors';
import { EntryFlowEnum } from '../../db/types/interfaces/interface-index';
import { registrationEmailConfirmEntryService } from '../services/entry/emailEntryService';
import { entryValidator, getUpperCaseEntryType } from '../helpers/entryValidator';
import { addExperience } from '../services/experience';
import { ExperienceTaskType } from '../../db/types/interfaces/ExperienceDto';
const logger = new RequestLogger();

export const auth = Router();

// registration flow
auth.post('/auth/register/:entryType', async (req, res, next) => {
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

// login flow
auth.post('/auth/login/:entryType', async (req, res, next) => {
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

auth.post('/auth/verify/phone/retry', async (req, res, next) => {
  try {
    const validatedBody = await bodyValidator(ConfirmTokenDto, req.body);
    const result = await sendPhoneVerificationCode(validatedBody);
    logger.info(req, { response: { result } });
    res.send(result);
  } catch (error) {
    next(error);
  }
});

// refresh token flow
auth.post('/auth/refresh-token', async (req, res, next) => {
  try {
    const validatedConfirm2FADtoData = await bodyValidator(RefreshEntryDto, req.body);

    const result = await entryRefreshToken(validatedConfirm2FADtoData);
    logger.info(req, { response: { result } });
    res.send(result);
  } catch (error) {
    next(error);
  }
});

// verification flow
auth.post('/auth/register/:entryType/confirm', async (req, res, next) => {
  try {
    if (req.params.entryType == EntryTypesEnum.Email) {
      const validatedBody = await bodyValidator(EmailVerificationDto, req.body);

      const result = await registrationEmailConfirmEntryService(validatedBody);

      logger.info(req, { response: { result } });
      if (result && 'investorId' in result && result.investorId) {
        await addExperience(result.investorId, {
          experienceType: 'registerWithEmail',
        });
      }
      res.send(result);
    } else if (req.params.entryType == EntryTypesEnum.Phone) {
      const validatedBody = await bodyValidator(PhoneVerificationDto, req.body);
      const result = await verifyPhoneEntryService(validatedBody);
      logger.info(req, { response: { result } });
      if (result && 'investorId' in result && result.investorId) {
        await addExperience(result.investorId, {
          experienceType: 'registerWithPhone',
        });
      }
      res.send(result);
    }
  } catch (error) {
    next(error);
  }
});

// get social entry url
auth.get('/auth/:entryType', async (req, res, next) => {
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