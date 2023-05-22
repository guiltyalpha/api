import { EntryTypesEnum } from '../../types/dto/entry';
import { DiscordEntryDto } from '../../types/dto/entry/discordDto';
import { EntryDto } from '../../types/dto/entry/entryDto';
import { GoogleEntryDto } from '../../types/dto/entry/googleDto';
import { TwitterEntryDto } from '../../types/dto/entry/twitterDto';
import { discordApiService } from '../apis/discordApiService';
import { googleApiService } from '../apis/googleApiService';
import { twitterApiService } from '../../../shared/services/apis/twitter/twitterApiService';
import { discordEntryService } from './discordEntryService';
import { googleEntryService } from './googleEntryService';
import { twitterEntryService } from './twitterEntryService';
import { RefreshEntryDto } from '../../types/dto/entry/refreshDto';
import { BadRequestError, BadRequestTypes, ForbiddenError } from '../../errors';
import { investorModel } from '../../../db/models/investorModel';
import { generateAccessTokenResponse, verifyRefreshToken } from './jwt';
import { EmailEntryDto, EmailRegistrationDto } from '../../types/dto/entry/emailEntryDto';
import {
  loginEmailEntryService,
  registrationEmailConfirmEntryService,
  registrationEmailEntryService,
} from './emailEntryService';
import { loginPhoneEntryService } from './phoneEntryService';
import { PhoneEntryDto, PhoneRegistrationDto } from '../../types/dto/entry/phoneEntryDto';
import { registrationPhoneEntryService } from './phoneEntryService';

export const getEntryUrl = async (entryType: EntryTypesEnum) => {
  switch (entryType) {
    case EntryTypesEnum.Twitter:
      return twitterApiService.fetchAuthUrl();

    case EntryTypesEnum.Discord:
      return discordApiService.getAuthUrl();

    case EntryTypesEnum.Google:
      return googleApiService.getAuthUrl();
    default:
      throw new Error(`entryType: ${entryType} is not implemented`);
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

export const entryConfirmRegistrationAction = async (emailToken: string | undefined) => {
  return registrationEmailConfirmEntryService(emailToken);
};

export const entryLogin = async (entryType: EntryTypesEnum, entryBodyDto: EntryDto) => {
  switch (entryType) {
    case EntryTypesEnum.Twitter:
      return twitterEntryService.login(entryBodyDto as TwitterEntryDto);

    case EntryTypesEnum.Discord:
      return discordEntryService.login(entryBodyDto as DiscordEntryDto);

    case EntryTypesEnum.Google:
      return googleEntryService.login(entryBodyDto as GoogleEntryDto);

    case EntryTypesEnum.Email:
      return loginEmailEntryService(entryBodyDto as EmailEntryDto);

    case EntryTypesEnum.Phone:
      return loginPhoneEntryService(entryBodyDto as PhoneEntryDto);

    default:
      throw new Error(`entryType: ${entryType} is not implemented`);
  }
};

export const entrySignUp = async (entryType: EntryTypesEnum, entryBodyDto: EntryDto) => {
  switch (entryType) {
    case EntryTypesEnum.Twitter:
      return twitterEntryService.signUp(entryBodyDto as TwitterEntryDto);

    case EntryTypesEnum.Discord:
      return discordEntryService.signUp(entryBodyDto as DiscordEntryDto);

    case EntryTypesEnum.Google:
      return googleEntryService.signUp(entryBodyDto as GoogleEntryDto);

    default:
      throw new Error(`entryType: ${entryType} is not implemented`);
  }
};
