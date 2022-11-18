import { telegramGetLoginUrlService, telegramValidateUserService } from '../../../shared/services/socials/telegram';
import { TelegramOauthDto } from '../../types/dto/auth/telegram';

export const telegramLoginService = () => {
  return {
    authorizationUrl: telegramGetLoginUrlService(),
  };
};

export const telegramAccessTokenService = async (telegramOauthDto: TelegramOauthDto, wallet: string) => {
  const user = await telegramValidateUserService(telegramOauthDto, wallet);

  return user;
};
