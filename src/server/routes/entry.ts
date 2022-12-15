import { Router } from 'express';

import { bodyValidator } from '../../shared/helpers/bodyValidator';
import { EntryTypesEnum } from '../../shared/interfaces/entry';
import { checkEntryAction, getEntryUrl } from '../services/entry';
import { DiscordEntryDto } from '../types/dto/entry/discordDto';
import { GoogleEntryDto } from '../types/dto/entry/googleDto';
import { TwitterEntryDto } from '../types/dto/entry/twitterDto';

export const entry = Router();

entry.get('/entry/:entryType', async (req, res) => {
  if (
    !req.params.entryType ||
    !Object.values(EntryTypesEnum).includes(req.params.entryType as unknown as EntryTypesEnum)
  ) {
    throw new Error('Wrong parameter');
  }

  const result = await getEntryUrl(req.params.entryType as EntryTypesEnum);
  res.send(result);
});

entry.post('/entry/:entryType', async (req, res) => {
  if (
    !req.params.entryType ||
    !Object.values(EntryTypesEnum).includes(req.params.entryType as unknown as EntryTypesEnum)
  ) {
    throw new Error('Wrong parameter');
  }

  const validatedBody = await validatorHelper(req.params.entryType as EntryTypesEnum, req.body);

  const result = await checkEntryAction(req.params.entryType as EntryTypesEnum, validatedBody);
  res.send(result);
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
