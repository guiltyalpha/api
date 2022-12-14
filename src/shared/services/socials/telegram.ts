import axios from 'axios';
import { getRepository } from 'typeorm';

import { TelegramUser } from '../../../db/entity';
import { getConfig } from '../../config';
import { constants } from '../../constants';
import { logger } from '../../logger';
import { investorService } from '../investor';

const log = logger(__filename);

const { TELEGRAM_BOT_ID, TELEGRAM_BOT_NAME, TELEGRAM_API_KEY } = getConfig();

export const telegramGetLoginUrlService = () => {
  return {
    botName: TELEGRAM_BOT_NAME,
    botId: TELEGRAM_BOT_ID,
  };
};

export const telegramSaveOrUpdateUser = async (telegramId: string, investorId: number) => {
  let telegramUser = await getRepository(TelegramUser).findOne({
    where: { investor: { id: investorId } },
    relations: ['investor'],
  });

  if (!telegramUser) {
    const investor = await investorService.getByInvestorIdOrFail(investorId);
    telegramUser = new TelegramUser();
    telegramUser.investor = investor;
  }

  telegramUser.telegramId = telegramId;

  await getRepository(TelegramUser).save(telegramUser);
};

export const checkJoined = async (user_id: string, group: string) => {
  try {
    const { data } = await axios.post(constants.telegram.getApiGetMembership, {
      api_key: TELEGRAM_API_KEY,
      group,
      user_id,
    } as any);
    return !!data.ok;
  } catch (error) {
    log.error(error.response?.data, 'Error telegram custom api get membership');
    throw new Error('Error telegram custom api get membership');
  }
};
