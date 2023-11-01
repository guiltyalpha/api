import express from 'express';
import { bodyValidator } from '../helpers';
import { entryLogin, entrySignUp, entryRefreshToken } from '../services/entry';
import { sendPhoneVerificationCode, verifyPhoneEntryService } from '../services/entry/phoneEntryService';
import { EntryTypesEnum } from '../../db/types/interfaces/entry';
import { ConfirmTokenDto } from '../../db/types/interfaces/entry/phoneEntryDto';
import { RefreshEntryDto } from '../../db/types/interfaces/entry/refreshDto';
import { RequestLogger } from '../services/logger';
import { BadRequestError, BadRequestErrorKeys } from '../errors';
import { EntryFlowEnum } from '../../db/types/interfaces/interface-index';
import { entryValidator, getUpperCaseEntryType } from '../helpers/entryValidator';
import { addExperience, subtractExperiencePoints } from '../services/experience';
import { ExperienceTaskType } from '../../db/types/interfaces/ExperienceDto';
const logger = new RequestLogger();

import {
  authVerifyCode,
  authVerifyCodeResend,
  bodyValidatorAuth,
  bodyValidatorVerifyCode,
  confirmAuth,
  disconnectAuth,
  сonnectAuth,
} from '../services/auth';
import { authMiddleware } from '../middlewares/authValidating';
import { subtractInviteTaskPoints } from '../services/loyalty/task/loyaltyTask';
import { twitterApiRequests } from '../services/apis/twitterApiRequests';
import { isLikeTweetLoyaltyTask } from '../services/loyalty/task/complete/isLikeTweetLoyaltyTask';

export const auth = express.Router();

auth.get('/auth/test', async (req, res, next) => {
  try {
    // const x = await twitterApiRequests.fetchTweetLikingUsers(
    //   '1624363056573677569-Hbg2JVkPFoaiZTICqB5NgYGNWP0mht',
    //   '58qCV8swhUgHQcKvuHT2RihHliFX1EKAcfSvj9VphlJNb',
    //   '1719642482341011718',
    // );

    const x = twitterApiRequests.fetchUserTweets(
      '1624363056573677569-Hbg2JVkPFoaiZTICqB5NgYGNWP0mht',
      '58qCV8swhUgHQcKvuHT2RihHliFX1EKAcfSvj9VphlJNb',
      '1624363056573677569',
    );

    console.log(x);
    res.send('xxx');
  } catch (err) {
    next(err);
  }
});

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

    if (results && req.params.entryType == EntryTypesEnum.Twitter) {
      await addExperience(req['investorId'] as number, { experienceType: 'connectTwitter' });
    } else if (results && req.params.entryType == EntryTypesEnum.Google) {
      await addExperience(req['investorId'] as number, { experienceType: 'connectGoogle' });
    } else if (results && req.params.entryType == EntryTypesEnum.Wallet) {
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
    const validatedBody = await bodyValidatorVerifyCode(req.params.entryType as EntryTypesEnum.Email, req.body);
    const result = await authVerifyCode(req.params.entryType as EntryTypesEnum.Email, validatedBody);

    if (req.params.entryType == EntryTypesEnum.Phone) {
      if (result && 'investorId' in result && result.investorId) {
        await addExperience(result.investorId, {
          experienceType: 'registerWithPhone',
        });
      }
    } else if (req.params.entryType == EntryTypesEnum.Email) {
      if (result && 'investorId' in result && result.investorId) {
        await addExperience(result.investorId, {
          experienceType: 'registerWithEmail',
        });
      }
    }

    logger.info(req, { response: { result } });
    res.send(result);
  } catch (error) {
    next(error);
  }
});

auth.post('/auth/register/:entryType/retry', async (req, res, next) => {
  try {
    const result = await authVerifyCodeResend(req.params.entryType as EntryTypesEnum, req.body);
    logger.info(req, { response: { result } });
    res.send(result);
  } catch (error) {
    next(error);
  }
});
