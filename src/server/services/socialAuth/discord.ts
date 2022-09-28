import {
  discordGetAccessTokenAndUserService,
  discordGetloginUrlService,
} from '../../../shared/services/socials/discord';
import { DiscordOauthDto } from '../../types/dto/auth/discord';

export const discordLoginService = () => {
  return {
    authorizationUrl: discordGetloginUrlService(),
  };
};

export const discordAccessTokenService = async (discordOauthDto: DiscordOauthDto, wallet: string) => {
  const user = await discordGetAccessTokenAndUserService(discordOauthDto.code, wallet);
  return user;
};
