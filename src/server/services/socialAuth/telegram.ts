import {
  BadRequestError,
  BadRequestErrorKeys,
  ConflictError,
  ConflictErrorKeys,
  InternalServerError,
  InternalServerErrorKeys,
} from '../../errors';
import { telegramUserModel } from '../../../db/models/telegramUserModel';
import { telegramAuthService } from '../apis/telegram/telegramAuthService';
import { taskProgressModel } from '../../../db/models';
import { In, Raw } from 'typeorm';
import { LoyaltyTaskType } from '../../../db/types/interfaces/loyalty';
import { NotFoundError, NotFoundErrorKeys } from '../../errors/NotFoundError';
import { Logger } from '../logger';
import { countLoginConnections } from '.';
const log = new Logger();

export const telegramLoginService = () => {
  return telegramAuthService.getUrl();
};

export const telegramAccessTokenService = async (telegramData: any, investorId: number) => {
  if (!telegramAuthService.isValid(telegramData))
    throw new BadRequestError(BadRequestErrorKeys.NotValidParameter, 'parameters is not valid');

  const accountUsed = await telegramUserModel.isAccountUsed(telegramData.id);
  if (accountUsed) throw new ConflictError(ConflictErrorKeys.AccountAlreadyExists, getUsername(telegramData));

  await telegramUserModel.store(telegramData.id, getUsername(telegramData), investorId);
  return {
    username: getUsername(telegramData),
    id: telegramData.id,
  };
};

export const telegramDisconnectUserService = async (investorId: number) => {
  const telegramUser = await telegramUserModel.getByInvestorId(investorId);
  if (!telegramUser) throw new NotFoundError(NotFoundErrorKeys.NotFound, 'User does not have telegram data');

  const countConnections = await countLoginConnections(investorId);
  if (countConnections === 1) {
    throw new BadRequestError(BadRequestErrorKeys.NotValidDataProvided, 'You cannot disable the only login method');
  }

  const questTwitterTasks = await taskProgressModel.getByConditionsWithRelations(
    {
      investorId,
      loyaltyTask: {
        type: In([LoyaltyTaskType.JoinTelegram]),
        endAt: Raw((alias) => `(${alias} > NOW() OR ${alias} IS NULL)`),
      },
    },
    ['loyaltyTask'],
  );

  await taskProgressModel.removeTaskProgresses(questTwitterTasks);

  await telegramUserModel.delete(telegramUser);
};

export const isTelegramBotInvited = (group: string) => {
  if (!group) throw new BadRequestError(BadRequestErrorKeys.NotValidParameter, 'group is not valid');
  try {
    return telegramAuthService.isBotInvited(group);
  } catch (e) {
    log.error(`Error telegram custom api get membership: ${e}`);
    throw new InternalServerError(InternalServerErrorKeys.Default, 'Internal server error');
  }
};

const getUsername = (telegramData) => {
  if (telegramData.username) return telegramData.username;
  if (telegramData.first_name && telegramData.last_name) return telegramData.first_name + telegramData.last_name;
  if (telegramData.first_name) return telegramData.first_name;
  if (telegramData.last_name) return telegramData.last_name;

  return telegramData.id;
};
