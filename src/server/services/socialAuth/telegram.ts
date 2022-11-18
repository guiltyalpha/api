import { HmacSHA256, SHA256 } from 'crypto-js';

import { getConfig } from '../../config';
import { telegramGetLoginUrlService, telegramSaveOrUpdateUser } from '../../../shared/services/socials/telegram';
import { TelegramOauthDto } from '../../types/dto/auth/telegram';

const { TELEGRAM_BOT_TOKEN } = getConfig();

export const telegramLoginService = () => {
  return {
    authorizationUrl: telegramGetLoginUrlService(),
  };
};

export const telegramAccessTokenService = async (telegramOauthDto: TelegramOauthDto, wallet: string) => {
  if (!isUserValid(telegramOauthDto)) throw new Error('parameters is not valid');
  await telegramSaveOrUpdateUser(telegramOauthDto.id, wallet);
  return {
    username: telegramOauthDto.username,
    id: telegramOauthDto.id,
  };
};

const isUserValid = (telegramOauthDto: TelegramOauthDto) => {
  const { hash: checkHash } = telegramOauthDto;

  const authData = {
    id: telegramOauthDto.id,
    first_name: telegramOauthDto.first_name,
    last_name: telegramOauthDto.last_name,
    username: telegramOauthDto.username,
    auth_date: telegramOauthDto.auth_date,
  };

  const dataCheckArr = Object.keys(authData)
    .map((key) => `${key}=${authData[key]}`)
    .sort()
    .join('\n');

  const secretKey = SHA256(TELEGRAM_BOT_TOKEN);
  const hash = String(HmacSHA256(dataCheckArr, secretKey));

  return hash === checkHash; // returns true if hash is valid
};
