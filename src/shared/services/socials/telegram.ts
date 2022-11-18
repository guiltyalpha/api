import { SHA256, HmacSHA256 } from 'crypto-js';
import { getRepository } from 'typeorm';
import { TelegramUser } from '../../../db/entity';

import { TelegramOauthDto } from '../../../server/types/dto/auth/telegram';
import { getConfig } from '../../config';
import { getInvestor } from '../investor';

const { TELEGRAM_BOT_NAME, TELEGRAM_REDIRECT_URL, TELEGRAM_BOT_TOKEN } = getConfig();

export const telegramGetLoginUrlService = () => {
  return {
    botName: TELEGRAM_BOT_NAME,
    redirectUrl: TELEGRAM_REDIRECT_URL,
  };
};

export const telegramValidateUserService = async (telegramOauthDto: TelegramOauthDto, wallet: string) => {
  if (!isUserValid(telegramOauthDto)) throw new Error('request data is invalid');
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

const telegramSaveOrUpdateUser = async (telegramId: string, wallet: string) => {
  let telegramUser = await getRepository(TelegramUser).findOne({
    where: { investor: { wallet } },
    relations: ['investor'],
  });

  if (!telegramUser) {
    const investor = await getInvestor(wallet);
    if (!investor) throw new Error(`investor with wallet doesn't exist`);
    telegramUser = new TelegramUser();
    telegramUser.investor = investor;
  }

  telegramUser.telegramId = telegramId;

  await getRepository(TelegramUser).save(telegramUser);
};
