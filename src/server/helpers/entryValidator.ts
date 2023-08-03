import { NotFoundError, NotFoundErrorKeys } from '../errors/NotFoundError';
import { EntryTypesEnum } from '../types/dto/entry';
import { EmailEntryDto, EmailRegistrationDto } from '../types/dto/entry/emailEntryDto';
import { GoogleEntryDto } from '../types/dto/entry/googleDto';
import { PhoneEntryDto, PhoneRegistrationDto } from '../types/dto/entry/phoneEntryDto';
import { TwitterEntryDto } from '../types/dto/entry/twitterDto';
import { WalletEntryDto } from '../types/dto/entry/walletEntryDto';
import { EntryFlowEnum } from '../types/interfaces';
import { bodyValidator } from './bodyValidator';

export const entryValidator = (entryType: EntryTypesEnum, body, flow: EntryFlowEnum) => {
  switch (entryType) {
    case EntryTypesEnum.Twitter:
      return bodyValidator(TwitterEntryDto, body);
    case EntryTypesEnum.Google:
      return bodyValidator(GoogleEntryDto, body);
    case EntryTypesEnum.Email:
      return bodyValidator(flow === EntryFlowEnum.Login ? EmailEntryDto : EmailRegistrationDto, body);
    case EntryTypesEnum.Phone:
      return bodyValidator(flow === EntryFlowEnum.Login ? PhoneEntryDto : PhoneRegistrationDto, body);
    case EntryTypesEnum.Wallet:
      return bodyValidator(WalletEntryDto, body);

    default:
      throw new NotFoundError(NotFoundErrorKeys.NotFound, `entryType: ${entryType} is not implemented`);
  }
};
