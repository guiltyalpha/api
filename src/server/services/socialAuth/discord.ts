import { SocialConnectionError } from '../../../shared/errors/SocialConnectionError';
import { discordApiService, discordTokenService } from '../../../shared/services/socials/discord';
import { DiscordEntryDto } from '../../types/dto/entry/discordDto';

export const discordLoginService = () => {
  return discordApiService.getAuthUrl();
};

export const discordAccessTokenService = async (discordOauthDto: DiscordEntryDto, investorId: number) => {
  const discordOathData = await discordApiService.fetchAccessTokenAndUser(discordOauthDto.code);

  const existedDiscordToken = await discordTokenService.getByInvestorId(investorId);

  if (!existedDiscordToken) {
    const accountUsed = await discordTokenService.isAccountUsed(discordOathData.discordId);
    if (accountUsed) throw new SocialConnectionError('Account already in use', discordOathData.discordUsername);
    await discordTokenService.create({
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
  const discordTokens = await discordTokenService.getByInvestorId(investorId);
  if (!discordTokens) throw new Error('User does not have discord data');

  await discordTokenService.delete(discordTokens);
};
