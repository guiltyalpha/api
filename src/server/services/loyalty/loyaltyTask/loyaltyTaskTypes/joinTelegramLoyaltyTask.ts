import { getRepository } from 'typeorm';
import { LoyaltyTask } from '../../../../../db/entity';
import { TelegramUser } from '../../../../../db/entity/TelegramUser';
import { JoinTelegramLoyaltyTaskBody } from '../../../../../shared/interfaces/loyalty/tasks';
import { checkJoined } from '../../../../../shared/services/socials/telegram';

export const isJoinTelegramLoyaltyTask = async (wallet: string, loyaltyTask: LoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as JoinTelegramLoyaltyTaskBody;

  const telegramUser = await getRepository(TelegramUser).findOne({
    where: {
      investor: {
        wallet,
      },
    },
    relations: ['investor'],
  });
  if (!telegramUser) return false;
  const isUserJoined = await checkJoined(telegramUser.telegramId, loyaltyTaskBody.chatId);
  return isUserJoined;
};
