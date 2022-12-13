import { getRepository } from 'typeorm';
import { LoyaltyTask } from '../../../../../db/entity';
import { TelegramUser } from '../../../../../db/entity/TelegramUser';
import { JoinTelegramLoyaltyTaskBody } from '../../../../../shared/interfaces/loyalty/tasks';
import { checkJoined } from '../../../../../shared/services/socials/telegram';

export const isJoinTelegramLoyaltyTask = async (investorId: number, loyaltyTask: LoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as JoinTelegramLoyaltyTaskBody;

  const telegramUser = await getRepository(TelegramUser).findOne({
    where: {
      investorId,
    },
  });
  if (!telegramUser) return false;
  const isUserJoined = await checkJoined(telegramUser.telegramId, loyaltyTaskBody.chatId);
  return isUserJoined;
};
