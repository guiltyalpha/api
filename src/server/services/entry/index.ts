import { EntryTypesEnum } from '../../types/dto/entry';
import { EntryDto } from '../../types/dto/entry/entryDto';
import { GoogleEntryDto } from '../../types/dto/entry/googleDto';
import { TwitterEntryDto } from '../../types/dto/entry/twitterDto';
import { googleApiService } from '../apis/googleApiService';
import { twitterApiService } from '../../../shared/services/apis/twitter/twitterApiService';
import { googleEntryService } from './googleEntryService';
import { twitterEntryService } from './twitterEntryService';
import { RefreshEntryDto } from '../../types/dto/entry/refreshDto';
import { BadRequestError, BadRequestTypes, ForbiddenError } from '../../errors';
import { investorModel } from '../../../db/models/investorModel';
import { generateAccessTokenResponse, verifyRefreshToken } from './jwt';
import { EmailEntryDto, EmailRegistrationDto } from '../../types/dto/entry/emailEntryDto';
import { loginEmailEntryService, registrationEmailEntryService } from './emailEntryService';
import { loginPhoneEntryService } from './phoneEntryService';
import { PhoneEntryDto, PhoneRegistrationDto } from '../../types/dto/entry/phoneEntryDto';
import { registrationPhoneEntryService } from './phoneEntryService';
import { walletEntryService } from './walletEntryService';
import { WalletEntryDto } from '../../types/dto/entry/walletEntryDto';

export const getEntryUrl = async (entryType: EntryTypesEnum) => {
  switch (entryType) {
    case EntryTypesEnum.Twitter:
      return twitterApiService.fetchAuthUrl();

    case EntryTypesEnum.Google:
      return googleApiService.getAuthUrl();
    default:
      throw new BadRequestError({
        errorCode: BadRequestTypes.NotValidDataProvided.errorCode,
        message: `entryType: ${entryType} is not implemented`,
      });
  }
};

export const entryRefreshToken = async (data: RefreshEntryDto) => {
  try {
    const { investorId } = verifyRefreshToken(data.refreshToken);

    const investor = await investorModel.getByInvestorId(investorId);
    if (!investor) throw new BadRequestError(BadRequestTypes.WrongRefreshToken);

    return generateAccessTokenResponse(investorId);
  } catch (error) {
    throw new ForbiddenError('Token is expired');
  }
};

export const entryRegistrationAction = async (entryDto: EmailRegistrationDto | PhoneRegistrationDto) => {
  if (entryDto instanceof EmailRegistrationDto) {
    return registrationEmailEntryService(entryDto);
  } else if (entryDto instanceof PhoneRegistrationDto) {
    return registrationPhoneEntryService(entryDto);
  }
};

export const entryLogin = async (entryType: EntryTypesEnum, entryBodyDto: EntryDto) => {
  switch (entryType) {
    case EntryTypesEnum.Twitter:
      return twitterEntryService(entryBodyDto as TwitterEntryDto);

    case EntryTypesEnum.Google:
      return googleEntryService(entryBodyDto as GoogleEntryDto);

    case EntryTypesEnum.Email:
      return loginEmailEntryService(entryBodyDto as EmailEntryDto);

    case EntryTypesEnum.Phone:
      return loginPhoneEntryService(entryBodyDto as PhoneEntryDto);

    case EntryTypesEnum.Wallet:
      return walletEntryService(entryBodyDto as WalletEntryDto);

    default:
      throw new BadRequestError({
        errorCode: BadRequestTypes.NotValidDataProvided.errorCode,
        message: `entryType: ${entryType} is not implemented`,
      });
  }
};

export const entrySignUp = async (entryType: EntryTypesEnum, entryBodyDto: EntryDto) => {
  switch (entryType) {
    case EntryTypesEnum.Twitter:
      return twitterEntryService(entryBodyDto as TwitterEntryDto);

    case EntryTypesEnum.Google:
      return googleEntryService(entryBodyDto as GoogleEntryDto);

    case EntryTypesEnum.Email:
      return registrationEmailEntryService(entryBodyDto as EmailRegistrationDto);

    case EntryTypesEnum.Phone:
      return registrationPhoneEntryService(entryBodyDto as PhoneRegistrationDto);

    case EntryTypesEnum.Wallet:
      return walletEntryService(entryBodyDto as WalletEntryDto);

    default:
      throw new BadRequestError({
        errorCode: BadRequestTypes.NotValidDataProvided.errorCode,
        message: `entryType: ${entryType} is not implemented`,
      });
  }
};
