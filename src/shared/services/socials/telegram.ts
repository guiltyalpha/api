import { getRepository } from 'typeorm';
import { TelegramUser } from '../../../db/entity';

import { TelegramOauthDto } from '../../../server/types/dto/auth/telegram';
import { getConfig } from '../../config';
import { getInvestor } from '../investor';

const { TELEGRAM_BOT_NAME, TELEGRAM_REDIRECT_URL } = getConfig();

export const telegramGetLoginUrlService = () => {
  return {
    botName: TELEGRAM_BOT_NAME,
    redirectUrl: TELEGRAM_REDIRECT_URL,
  };
};

export const telegramValidateUserService = async (telegramOauthDto: TelegramOauthDto, wallet: string) => {
  await telegramSaveOrUpdateUser(telegramOauthDto.id, wallet);
  return {
    username: telegramOauthDto.username,
    id: telegramOauthDto.id,
  };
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
