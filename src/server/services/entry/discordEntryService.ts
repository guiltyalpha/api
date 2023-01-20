import { discordTokenModel } from '../../../db/models/discordTokenModel';
import { discordUserModel } from '../../models/discordUserModel';
import { DiscordEntryDto } from '../../types/dto/entry/discordDto';
import { discordApiService } from '../../../shared/services/apis/discordApiService';
import { generate2FAEntryResponse, generateEntryResponse } from './jwt';
import { createInvestor } from '../investor';
import { SocialConnectionError } from '../../../shared/errors/SocialConnectionError';
import { EntryFlowEnum } from '../../types/interfaces';

export const discordEntryService = async (discordEntryDto: DiscordEntryDto) => {
  const discordOathData = await discordApiService.fetchAccessTokenAndUser(discordEntryDto.code);

  const existedDiscordUser = await discordUserModel.getByDiscordId(discordOathData.discordId);
  if (existedDiscordUser) {
    if (existedDiscordUser.investor.twoFactorAuth?.confirmed) {
      return generate2FAEntryResponse(
        existedDiscordUser.investorId,
        existedDiscordUser.discordUsername,
        existedDiscordUser.investor.twoFactorAuth.phoneNumber,
      );
    }
    return generateEntryResponse(
      existedDiscordUser.investorId,
      EntryFlowEnum.Login,
      existedDiscordUser.discordUsername,
    );
  }

  const isDiscordAccountUsed = await discordTokenModel.getByDiscordId(discordOathData.discordId);
  if (isDiscordAccountUsed) throw new SocialConnectionError('Account already in use', discordOathData.discordUsername);

  const investor = await createInvestor();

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

  return generateEntryResponse(discordUser.investorId, EntryFlowEnum.Create, discordUser.discordUsername);
};
