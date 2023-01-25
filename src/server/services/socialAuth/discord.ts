import { SocialConnectionError } from '../../../shared/errors/SocialConnectionError';
import { discordTokenModel } from '../../../db/models/discordTokenModel';
import { DiscordEntryDto } from '../../types/dto/entry/discordDto';
import { discordApiService } from '../../../shared/services/apis/discordApiService';

export const discordLoginService = () => {
  return discordApiService.getAuthUrl();
};

export const discordAccessTokenService = async (discordOauthDto: DiscordEntryDto, investorId: number) => {
  const discordOathData = await discordApiService.fetchAccessTokenAndUser(discordOauthDto.code);

  const existedDiscordToken = await discordTokenModel.getByInvestorId(investorId);

  if (!existedDiscordToken) {
    const isDiscordAccountUsed = await discordTokenModel.getAllByDiscordId(discordOathData.discordId);

    const newAccount = isDiscordAccountUsed.find((acc) => acc.investor?.username); // old users don't have a username
    if (newAccount) throw new SocialConnectionError('Account already in use', discordOathData.discordUsername);

    await discordTokenModel.create({
      investorId,
      discordId: discordOathData.discordId,
      discordUsername: discordOathData.discordUsername,
      accessToken: discordOathData.accessToken,
      refreshToken: discordOathData.refreshToken,
      expiredIn: discordOathData.expiredIn,
    });
  }

  return {
    id: discordOathData.discordId,
    username: discordOathData.discordUsername,
  };
};

export const discordDisconnectUserService = async (investorId: number) => {
  const discordTokens = await discordTokenModel.getByInvestorId(investorId);
  if (!discordTokens) throw new Error('User does not have discord data');

  await discordTokenModel.delete(discordTokens);
};
