import express from 'express';
import { bodyValidator } from '../../helpers';
import { entryLogin, entrySignUp, entryRefreshToken } from '../../services/entry';
import { sendPhoneVerificationCode, verifyPhoneEntryService } from '../../services/entry/phoneEntryService';
import { EntryTypesEnum } from '../../../db/types/interfaces/entry';
import { ConfirmTokenDto, PhoneVerificationDto } from '../../../db/types/interfaces/entry/phoneEntryDto';
import { RefreshEntryDto } from '../../../db/types/interfaces/entry/refreshDto';
import { EmailVerificationDto } from '../../../db/types/interfaces/entry/emailEntryDto';
import { RequestLogger } from '../../services/logger';
import { BadRequestError, BadRequestErrorKeys } from '../../errors';
import { EntryFlowEnum } from '../../../db/types/interfaces/interface-index';
import { registrationEmailConfirmEntryService } from '../../services/entry/emailEntryService';
import { entryValidator, getUpperCaseEntryType } from '../../helpers/entryValidator';
import { addExperience, subtractExperiencePoints } from '../../services/experience';
import { ExperienceTaskType } from '../../../db/types/interfaces/ExperienceDto';
const logger = new RequestLogger();

import { bodyValidatorAuth, confirmAuth, disconnectAuth, сonnectAuth } from '../../services/auth';
import { authMiddleware } from '../../middlewares/authValidating';
import { subtractInviteTaskPoints } from '../../services/loyalty/task/loyaltyTask';

export const auth = express.Router();

// auth connection flow
auth.get('/auth/:entryType/connect', async (req, res, next) => {
  try {
    const authObject = await сonnectAuth(req.params.entryType as EntryTypesEnum);
    logger.info(req, { response: { authObject } });
    res.send(authObject);
  } catch (err) {
    next(err);
  }
});

auth.post('/auth/:entryType/confirm', authMiddleware, async (req, res, next) => {
  try {
    const body = await bodyValidatorAuth(req.params.entryType as EntryTypesEnum, req.body);
    const results = await confirmAuth(req.params.entryType as EntryTypesEnum, body, req['investorId'] as number);

    logger.info(req, { response: { results } });

    if (results && req.params.entryType == EntryTypesEnum.Twitter && results.username) {
      await addExperience(req['investorId'] as number, { experienceType: 'connectTwitter' });
    } else if (results && req.params.entryType == EntryTypesEnum.Google && results.username) {
      await addExperience(req['investorId'] as number, { experienceType: 'connectGoogle' });
    } else if (results && req.params.entryType == EntryTypesEnum.Wallet && results.username) {
      await addExperience(req['investorId'] as number, { experienceType: 'connectWallet' });
    }
    res.send(results);
  } catch (err) {
    next(err);
  }
});

auth.post('/auth/:entryType/disconnect', authMiddleware, async (req, res, next) => {
  try {
    await disconnectAuth(req.params.entryType as EntryTypesEnum, req['investorId']);
    if (req.params.entryType == EntryTypesEnum.Google) {
      await subtractExperiencePoints(req['investorId'] as number, 'google');
    } else if (req.params.entryType == EntryTypesEnum.Twitter) {
      await subtractExperiencePoints(req['investorId'] as number, 'twitter');
      await subtractInviteTaskPoints(req['investorId'] as number, 'twitter');
    } else if (req.params.entryType == EntryTypesEnum.Wallet) {
      await subtractExperiencePoints(req['investorId'] as number, 'wallet');
      await subtractInviteTaskPoints(req['investorId'] as number, 'wallet');
    }

    logger.info(req, { response: { success: true } });
    res.send({ success: true });
  } catch (err) {
    next(err);
  }
});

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
