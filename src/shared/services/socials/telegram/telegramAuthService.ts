import { HmacSHA256, SHA256 } from 'crypto-js';

import { getConfig } from '../../../config';
import { logger } from '../../../logger';

const { TELEGRAM_BOT_NAME, TELEGRAM_BOT_ID, TELEGRAM_BOT_TOKEN } = getConfig();

const log = logger(__filename);

class TelegramAuthService {
  getUrl() {
    return {
      botName: TELEGRAM_BOT_NAME,
      botId: TELEGRAM_BOT_ID,
    };
  }

  isValid(telegramOauthDto: any) {
    const { hash: checkHash } = telegramOauthDto;

    const dataCheckArr = Object.keys(telegramOauthDto)
      .filter((key) => key !== 'hash')
      .map((key) => `${key}=${telegramOauthDto[key]}`)
      .sort()
      .join('\n');

    const secretKey = SHA256(TELEGRAM_BOT_TOKEN);
    const hash = String(HmacSHA256(dataCheckArr, secretKey));

    return hash === checkHash; // returns true if hash is valid
  }
}

export const telegramAuthService = new TelegramAuthService();
