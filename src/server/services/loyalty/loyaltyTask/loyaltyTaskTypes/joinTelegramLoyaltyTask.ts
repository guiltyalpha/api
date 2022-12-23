import { LoyaltyTask } from '../../../../../db/entity';
import { JoinTelegramLoyaltyTaskBody } from '../../../../../shared/interfaces/loyalty/tasks';
import { telegramApiService, telegramUserService } from '../../../../../shared/services/socials/telegram';

export const isJoinTelegramLoyaltyTask = async (investorId: number, loyaltyTask: LoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as JoinTelegramLoyaltyTaskBody;

  const telegramUser = await telegramUserService.getByInvestorId(investorId);
  if (!telegramUser) return false;

  const isUserJoined = await telegramApiService.checkJoined(telegramUser.telegramId, loyaltyTaskBody.chatId);
  return isUserJoined;
};
