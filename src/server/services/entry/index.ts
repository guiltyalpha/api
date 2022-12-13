import { EntryTypesEnum } from '../../../shared/interfaces/entry';
import { investorService } from '../../../shared/services/investor';
import { discordGetOauthDataService, discordGetLoginUrlService } from '../../../shared/services/socials/discord';
import { discordTokenService } from '../../../shared/services/socials/discordTokenService';
import { discordUserService } from '../../../shared/services/socials/discordUserService';
import { twitterGenerateLoginUrlService, twitterGetOauthTokenService } from '../../../shared/services/socials/twitter';
import { twitterTokenService } from '../../../shared/services/socials/twitterTokenService';
import { twitterUserService } from '../../../shared/services/socials/twitterUserService';
import { DiscordEntryDto } from '../../types/dto/entry/discordDto';
import { EntryDto } from '../../types/dto/entry/entryDto';
import { TwitterEntryDto } from '../../types/dto/entry/twitterDto';
import { generateJWTToken } from './jwt';

export const getEntryUrl = async (entryType: EntryTypesEnum) => {
  switch (entryType) {
    case EntryTypesEnum.Twitter:
      return twitterGenerateLoginUrlService();

    case EntryTypesEnum.Discord:
      return discordGetLoginUrlService();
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
    default:
      throw new Error(`entryType: ${entryType} is not implemented`);
  }
};

const twitterEntryService = async (twitterEntryDto: TwitterEntryDto) => {
  const twitterOathData = await twitterGetOauthTokenService(twitterEntryDto);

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
  const discordOathData = await discordGetOauthDataService(discordEntryDto.code);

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
