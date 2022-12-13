import { discordGetLoginUrlService, discordGetOauthDataService } from '../../../shared/services/socials/discord';
import { discordTokenService } from '../../../shared/services/socials/discordTokenService';
import { DiscordEntryDto } from '../../types/dto/entry/discordDto';

export const discordLoginService = () => {
  return {
    authorizationUrl: discordGetLoginUrlService(),
  };
};

export const discordAccessTokenService = async (discordOauthDto: DiscordEntryDto, investorId: number) => {
  const discordOathData = await discordGetOauthDataService(discordOauthDto.code);

  const existedDiscordToken = await discordTokenService.getByInvestorId(investorId);

  if (!existedDiscordToken) {
    await discordTokenService.create({
      investorId,
      discordId: discordOathData.discordId,
      accessToken: discordOathData.accessToken,
      refreshToken: discordOathData.refreshToken,
      expiredIn: discordOathData.expiredIn,
    });
  }

  return {
    discordId: discordOathData.discordId,
    discordUsername: discordOathData.discordUsername,
  };
};
