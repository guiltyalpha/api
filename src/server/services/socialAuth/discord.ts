import { discordGetAccessTokenService, discordGetloginUrlService } from '../../../shared/services/socials/discord';
import { DiscordOauthDto } from '../../types/dto/auth/discord';

export const discordLoginService = async () => {
  return {
    authorizationUrl: discordGetloginUrlService(),
  };
};

export const discordAccessTokenService = async (discordOauthDto: DiscordOauthDto) => {
  const accessToken = await discordGetAccessTokenService(discordOauthDto.code);
  return {
    accessToken,
  };
};
