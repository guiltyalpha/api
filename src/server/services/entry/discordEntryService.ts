import { discordTokenModel } from '../../../db/models/discordTokenModel';
import { discordUserModel } from '../../../db/models/discordUserModel';
import { DiscordEntryDto } from '../../types/dto/entry/discordDto';
import { discordApiService } from '../apis/discordApiService';
import { generate2FAEntryResponse, generateEntryResponse } from './jwt';
import { createInvestor } from '../investor';
import { SocialConnectionError } from '../../errors';
import { EntryFlowEnum } from '../../types/interfaces';

export class DiscordEntryService {
  async login(discordEntryDto: DiscordEntryDto) {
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
  }

  async signUp(discordEntryDto: DiscordEntryDto) {
    const discordOathData = await discordApiService.fetchAccessTokenAndUser(discordEntryDto.code);
    const existedDiscordUser = await discordUserModel.getByDiscordId(discordOathData.discordId);

    if (existedDiscordUser) throw new SocialConnectionError('Account already in use', discordOathData.discordUsername);

    const isDiscordAccountUsed = await discordTokenModel.getAllByDiscordId(discordOathData.discordId);
    if (isDiscordAccountUsed) {
      const newAccount = isDiscordAccountUsed.find((acc) => acc.investor?.username);
      if (newAccount) throw new SocialConnectionError('Account already in use', discordOathData.discordUsername);
    }

    const investor = await createInvestor();

    const discordUser = await discordUserModel.create({
      investorId: investor.id,
      discordId: discordOathData.discordId,
      discordUsername: discordOathData.discordUsername,
    });

    await discordTokenModel.create({
      investorId: investor.id,
      discordId: discordOathData.discordId,
      discordUsername: discordOathData.discordUsername,
      accessToken: discordOathData.accessToken,
      refreshToken: discordOathData.refreshToken,
      expiredIn: discordOathData.expiredIn,
    });

    return generateEntryResponse(discordUser.investorId, EntryFlowEnum.Create, discordUser.discordUsername);
  }
}

export const discordEntryService = new DiscordEntryService();
