import { telegramUserService } from '../../../shared/services/socials/telegram';
import { telegramAuthService } from '../../../shared/services/socials/telegram/telegramAuthService';

export const telegramLoginService = () => {
  return telegramAuthService.getUrl();
};

export const telegramAccessTokenService = async (telegramData: any, investorId: number) => {
  if (!telegramAuthService.isValid(telegramData)) throw new Error('parameters is not valid');

  await telegramUserService.store(telegramData.id, investorId);
  return {
    username: telegramData.username || telegramData.first_name || telegramData.last_name || telegramData.id,
    id: telegramData.id,
  };
};

export const telegramDisconnectUserService = async (investorId: number) => {
  const telegramUser = await telegramUserService.getByInvestorId(investorId);
  if (!telegramUser) throw new Error('User does not have telegram data');

  await telegramUserService.delete(telegramUser);
};
