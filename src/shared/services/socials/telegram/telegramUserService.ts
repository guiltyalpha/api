import { getRepository } from 'typeorm';
import { TelegramUser } from '../../../../db/entity';

class TelegramUserService {
  async store(telegramId: string, investorId: number) {
    const savedTelegramTokenUser = await this.getByInvestorId(investorId);
    if (savedTelegramTokenUser) return;

    await this.save(telegramId, investorId);
  }

  getByInvestorId(investorId: number) {
    return getRepository(TelegramUser).findOne({
      where: { investorId },
    });
  }

  private update(telegramUser: TelegramUser) {
    return getRepository(TelegramUser).save(telegramUser);
  }

  private save(telegramId: string, investorId: number) {
    const telegramUser = getRepository(TelegramUser).create({
      investorId,
      telegramId,
    });

    return getRepository(TelegramUser).save(telegramUser);
  }
}

export const telegramUserService = new TelegramUserService();
