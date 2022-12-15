import { EntryTypesEnum } from '../../../shared/interfaces/entry';
import { investorService } from '../../../shared/services/investorService';
import { discordApiService, discordTokenService, discordUserService } from '../../../shared/services/socials/discord';
import { googleApiService } from '../../../shared/services/socials/google';
import { twitterTokenService, twitterUserService, twitterApiService } from '../../../shared/services/socials/twitter';
import { DiscordEntryDto } from '../../types/dto/entry/discordDto';
import { EntryDto } from '../../types/dto/entry/entryDto';
import { GoogleEntryDto } from '../../types/dto/entry/googleDto';
import { TwitterEntryDto } from '../../types/dto/entry/twitterDto';
import { generateJWTToken } from './jwt';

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

const twitterEntryService = async (twitterEntryDto: TwitterEntryDto) => {
  const twitterOathData = await twitterApiService.fetchAuthData(twitterEntryDto);

  const existedTwitterUser = await twitterUserService.getByTwitterId(twitterOathData.results.user_id);
  if (existedTwitterUser) {
    return generateJWTToken(existedTwitterUser.investorId);
  }

  const investor = await investorService.create();
  const twitterUser = await twitterUserService.create({
    investorId: investor.id,
    twitterId: twitterOathData.results.user_id,
    twitterUsername: twitterOathData.results.screen_name,
  });

  await twitterTokenService.create({
    investorId: investor.id,
    twitterId: twitterOathData.results.user_id,
    oauthAccessToken: twitterOathData.oauthAccessToken,
    oauthAccessTokenSecret: twitterOathData.oauthAccessTokenSecret,
  });

  return generateJWTToken(twitterUser.investorId);
};

const discordEntryService = async (discordEntryDto: DiscordEntryDto) => {
  const discordOathData = await discordApiService.fetchAccessTokenAndUser(discordEntryDto.code);

  const existedDiscordUser = await discordUserService.getByDiscordId(discordOathData.discordId);
  if (existedDiscordUser) {
    return generateJWTToken(existedDiscordUser.investorId);
  }

  const investor = await investorService.create();

  const discordUser = await discordUserService.create({
    investorId: investor.id,
    discordId: discordOathData.discordId,
    discordUsername: discordOathData.discordUsername,
  });

  await discordTokenService.create({
    investorId: investor.id,
    discordId: discordOathData.discordId,
    accessToken: discordOathData.accessToken,
    refreshToken: discordOathData.refreshToken,
    expiredIn: discordOathData.expiredIn,
  });

  return generateJWTToken(discordUser.investorId);
};

const googleEntryService = async (googleEntryDto: GoogleEntryDto) => {
  const googleUser = await googleApiService.fetchAccessTokenAndUser(googleEntryDto.code);

  // const existedDiscordUser = await discordUserService.getByDiscordId(discordOathData.discordId);
  // if (existedDiscordUser) {
  //   return generateJWTToken(existedDiscordUser.investorId);
  // }

  // const investor = await investorService.create();

  // const discordUser = await discordUserService.create({
  //   investorId: investor.id,
  //   discordId: discordOathData.discordId,
  //   discordUsername: discordOathData.discordUsername,
  // });

  // await discordTokenService.create({
  //   investorId: investor.id,
  //   discordId: discordOathData.discordId,
  //   accessToken: discordOathData.accessToken,
  //   refreshToken: discordOathData.refreshToken,
  //   expiredIn: discordOathData.expiredIn,
  // });

  // return generateJWTToken(discordUser.investorId);
  return {};
};
