import { discordTokenModel } from '../../../db/models/discordTokenModel';
import { discordUserModel } from '../../models/discordUserModel';
import { investorModel } from '../../models/investorModel';
import { DiscordEntryDto } from '../../types/dto/entry/discordDto';
import { discordApiService } from '../../../shared/services/apis/discordApiService';
import { generateEntryResponse } from './jwt';

export const discordEntryService = async (discordEntryDto: DiscordEntryDto) => {
  const discordOathData = await discordApiService.fetchAccessTokenAndUser(discordEntryDto.code);

  const existedDiscordUser = await discordUserModel.getByDiscordId(discordOathData.discordId);
  if (existedDiscordUser) {
    return generateEntryResponse(existedDiscordUser.investorId, existedDiscordUser.discordUsername);
  }

  const investor = await investorModel.create();

  const discordUser = await discordUserModel.create({
    investorId: investor.id,
    discordId: discordOathData.discordId,
    discordUsername: discordOathData.discordUsername,
  });

  const accountUsed = await discordTokenModel.isAccountUsed(discordOathData.discordId);
  if (!accountUsed) {
    await discordTokenModel.create({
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
