import { investorService } from '../../../shared/services/investorService';
import { discordApiService, discordTokenService, discordUserService } from '../../../shared/services/socials/discord';
import { DiscordEntryDto } from '../../types/dto/entry/discordDto';
import { generateEntryResponse } from './jwt';

export const discordEntryService = async (discordEntryDto: DiscordEntryDto) => {
  const discordOathData = await discordApiService.fetchAccessTokenAndUser(discordEntryDto.code);

  const existedDiscordUser = await discordUserService.getByDiscordId(discordOathData.discordId);
  if (existedDiscordUser) {
    return generateEntryResponse(existedDiscordUser.investorId, existedDiscordUser.discordUsername);
  }

  const investor = await investorService.create();

  const discordUser = await discordUserService.create({
    investorId: investor.id,
    discordId: discordOathData.discordId,
    discordUsername: discordOathData.discordUsername,
  });

  const accountUsed = await discordTokenService.isAccountUsed(discordOathData.discordId);
  if (!accountUsed) {
    await discordTokenService.create({
      investorId: investor.id,
      discordId: discordOathData.discordId,
      discordUsername: discordOathData.discordUsername,
      accessToken: discordOathData.accessToken,
      refreshToken: discordOathData.refreshToken,
      expiredIn: discordOathData.expiredIn,
    });
  }

  return generateEntryResponse(discordUser.investorId, discordUser.discordUsername);
};
