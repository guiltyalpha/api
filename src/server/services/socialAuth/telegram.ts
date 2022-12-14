import { HmacSHA256, SHA256 } from 'crypto-js';

import { getConfig } from '../../config';
import { telegramGetLoginUrlService, telegramSaveOrUpdateUser } from '../../../shared/services/socials/telegram';

const { TELEGRAM_BOT_TOKEN } = getConfig();

export const telegramLoginService = () => {
  return telegramGetLoginUrlService();
};

export const telegramAccessTokenService = async (telegramData: any, investorId: number) => {
  if (!isUserValid(telegramData)) throw new Error('parameters is not valid');
  await telegramSaveOrUpdateUser(telegramData.id, investorId);
  return {
    username: telegramData.username || telegramData.first_name || telegramData.last_name || telegramData.id,
    id: telegramData.id,
  };
};

const isUserValid = (telegramOauthDto: any) => {
  const { hash: checkHash } = telegramOauthDto;

  const dataCheckArr = Object.keys(telegramOauthDto)
    .filter((key) => key !== 'hash')
    .map((key) => `${key}=${telegramOauthDto[key]}`)
    .sort()
    .join('\n');

  const secretKey = SHA256(TELEGRAM_BOT_TOKEN);
  const hash = String(HmacSHA256(dataCheckArr, secretKey));

  return hash === checkHash; // returns true if hash is valid
};
