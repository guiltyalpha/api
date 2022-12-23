import { EntryTypesEnum } from '../../../shared/interfaces/entry';
import { discordApiService } from '../../../shared/services/socials/discord';
import { googleApiService } from '../../../shared/services/socials/google';
import { twitterApiService } from '../../../shared/services/socials/twitter';
import { DiscordEntryDto } from '../../types/dto/entry/discordDto';
import { EntryDto } from '../../types/dto/entry/entryDto';
import { GoogleEntryDto } from '../../types/dto/entry/googleDto';
import { TwitterEntryDto } from '../../types/dto/entry/twitterDto';
import { discordEntryService } from './discordEntryService';
import { googleEntryService } from './googleEntryService';
import { twitterEntryService } from './twitterEntryService';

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

    default:
      throw new Error(`entryType: ${entryType} is not implemented`);
  }
};
