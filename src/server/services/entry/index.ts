import { EntryTypesEnum } from '../../types/dto/entry';
import { DiscordEntryDto } from '../../types/dto/entry/discordDto';
import { EntryDto } from '../../types/dto/entry/entryDto';
import { GoogleEntryDto } from '../../types/dto/entry/googleDto';
import { TwitterEntryDto } from '../../types/dto/entry/twitterDto';
import { discordApiService } from '../../../shared/services/apis/discordApiService';
import { googleApiService } from '../../../shared/services/apis/googleApiService';
import { twitterApiService } from '../../../shared/services/apis/twitter/twitterApiService';
import { discordEntryService } from './discordEntryService';
import { googleEntryService } from './googleEntryService';
import { twitterEntryService } from './twitterEntryService';
import { RefreshEntryDto } from '../../types/dto/entry/refreshDto';
import { BadRequestError, BadRequestTypes } from '../../../shared/errors/BadRequestError';
import { investorModel } from '../../../db/models/investorModel';
import { generateAccessTokenResponse, verifyRefreshToken } from './jwt';
<<<<<<< HEAD
import { EmailEntryDto } from '../../types/dto/entry/emailDto';
import { loginEntryService, registrationConfirmEntryService, registrationEntryService } from './emailEntryService';
=======
import { ForbiddenError } from '../../../shared/errors/ForbiddenError';
>>>>>>> 3d2bd59cdd85863408a723571a43380c66ef2300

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

export const checkEntryAction = async (entryType: EntryTypesEnum, entryBodyDto: EntryDto) => {
  switch (entryType) {
    case EntryTypesEnum.Twitter:
      return twitterEntryService(entryBodyDto as TwitterEntryDto);

    case EntryTypesEnum.Discord:
      return discordEntryService(entryBodyDto as DiscordEntryDto);

    case EntryTypesEnum.Google:
      return googleEntryService(entryBodyDto as GoogleEntryDto);

    case EntryTypesEnum.Email:
      return loginEntryService(entryBodyDto as EmailEntryDto);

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

export const entryRegistrationAction = async (emailEntryDto: EmailEntryDto) => {
  return registrationEntryService(emailEntryDto);
};

export const entryConfirmRegistrationAction = async (emailToken: string | undefined) => {
  return registrationConfirmEntryService(emailToken);
};
