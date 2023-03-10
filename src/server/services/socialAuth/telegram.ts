import { SocialConnectionError } from '../../../shared/errors/SocialConnectionError';
import { telegramUserModel } from '../../../db/models/telegramUserModel';
import { telegramAuthService } from '../../../shared/services/apis/telegram/telegramAuthService';

export const telegramLoginService = () => {
  return telegramAuthService.getUrl();
};

export const telegramAccessTokenService = async (telegramData: any, investorId: number) => {
  if (!telegramAuthService.isValid(telegramData)) throw new Error('parameters is not valid');

  const accountUsed = await telegramUserModel.isAccountUsed(telegramData.id);
  if (accountUsed) throw new SocialConnectionError('Account already in use', getUsername(telegramData));

  await telegramUserModel.store(telegramData.id, getUsername(telegramData), investorId);
  return {
    username: getUsername(telegramData),
    id: telegramData.id,
  };
};

export const telegramDisconnectUserService = async (investorId: number) => {
  const telegramUser = await telegramUserModel.getByInvestorId(investorId);
  if (!telegramUser) throw new Error('User does not have telegram data');

  await telegramUserModel.delete(telegramUser);
};

const getUsername = (telegramData) => {
  if (telegramData.username) return telegramData.username;
  if (telegramData.first_name && telegramData.last_name) return telegramData.first_name + telegramData.last_name;
  if (telegramData.first_name) return telegramData.first_name;
  if (telegramData.last_name) return telegramData.last_name;

  return telegramData.id;
};
