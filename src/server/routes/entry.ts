import { Router } from 'express';

import { bodyValidator } from '../../shared/helpers/bodyValidator';
import { auth2FAMiddleware } from '../middlewares/authValidating';
import { confirmLogin, retrySendVerificationCode, sendVerificationCode } from '../services/2fa';
import { checkEntryAction, entryRefreshToken, getEntryUrl } from '../services/entry';
import { Confirm2FADto } from '../types/dto/2fa/ConfirmDto';
import { EntryTypesEnum } from '../types/dto/entry';
import { DiscordEntryDto } from '../types/dto/entry/discordDto';
import { GoogleEntryDto } from '../types/dto/entry/googleDto';
import { RefreshEntryDto } from '../types/dto/entry/refreshDto';
import { TwitterEntryDto } from '../types/dto/entry/twitterDto';

export const entry = Router();

entry.post('/entry/2fa/login', auth2FAMiddleware, async (req, res, next) => {
  try {
    await sendVerificationCode(req['investorId'] as number);
    res.send({ success: true });
  } catch (error) {
    next(error);
  }
});

entry.post('/entry/2fa/confirm', auth2FAMiddleware, async (req, res, next) => {
  try {
    const validatedConfirm2FADtoData = await bodyValidator(Confirm2FADto, req.body);

    const result = await confirmLogin(req['investorId'] as number, validatedConfirm2FADtoData.code);
    res.send(result);
  } catch (error) {
    next(error);
  }
});

entry.post('/entry/2fa/retry', auth2FAMiddleware, async (req, res, next) => {
  try {
    await retrySendVerificationCode(req['investorId'] as number);
    res.send({ success: true });
  } catch (error) {
    next(error);
  }
});

entry.post('/entry/refresh-token', async (req, res, next) => {
  try {
    const validatedConfirm2FADtoData = await bodyValidator(RefreshEntryDto, req.body);

    const result = await entryRefreshToken(validatedConfirm2FADtoData);
    res.send(result);
  } catch (error) {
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
    res.send(result);
  } catch (error) {
    next(error);
  }
});

entry.post('/entry/:entryType', async (req, res, next) => {
  try {
    if (
      !req.params.entryType ||
      !Object.values(EntryTypesEnum).includes(req.params.entryType as unknown as EntryTypesEnum)
    ) {
      throw new Error('Wrong parameter');
    }

    const validatedBody = await validatorHelper(req.params.entryType as EntryTypesEnum, req.body);

    const result = await checkEntryAction(req.params.entryType as EntryTypesEnum, validatedBody);
    res.send(result);
  } catch (error) {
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

    default:
      throw new Error(`entryType: ${entryType} is not implemented`);
  }
};
