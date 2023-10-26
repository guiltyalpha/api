import { emailUserModel, phoneUserModel, twitterUserModel, walletUserModel } from '../../../db/models';
import { googleUserModel } from '../../../db/models/googleUserModel';
import { DiscordEntryDto } from '../../../db/types/interfaces/entry/discordDto';
import { TelegramEntryDto } from '../../../db/types/interfaces/entry/telegramDto';
import { EntryFlowEnum } from '../../../db/types/interfaces/interface-index';
import { SocialTypesEnum } from '../../../db/types/interfaces/socials';
import { BadRequestError, BadRequestErrorKeys } from '../../errors';
import { NotFoundError, NotFoundErrorKeys } from '../../errors/NotFoundError';
import { bodyValidator } from '../../helpers';
import { discordAccessTokenService, discordDisconnectUserService, discordLoginService } from './discord';
import { googleLoginService } from './google';
import { telegramAccessTokenService, telegramDisconnectUserService, telegramLoginService } from './telegram';

export const countLoginConnections = async (investorId: number) => {
  const [twitterUser, walletUser, googleUser] = await Promise.all([
    await twitterUserModel.getByInvestorId(investorId),
    await walletUserModel.getByInvestorId(investorId),
    await googleUserModel.getByInvestorId(investorId),
    await emailUserModel.getByInvestorId(investorId),
    await phoneUserModel.getByInvestorId(investorId),
  ]);

  const truthyValues = [twitterUser, walletUser, googleUser].filter(Boolean);
  return truthyValues.length;
};

export const сonnectSocials = async (socialsType: SocialTypesEnum) => {
  switch (socialsType) {
    case SocialTypesEnum.Discord:
      return discordLoginService();
    case SocialTypesEnum.Telegram:
      return telegramLoginService();
    default:
      throw new BadRequestError(BadRequestErrorKeys.NotValidDataProvided);
  }
};

export const confirmSocials = async (socialsType: SocialTypesEnum, body, investorId) => {
  switch (socialsType) {
    case SocialTypesEnum.Discord:
      return discordAccessTokenService(body, investorId);
    case SocialTypesEnum.Telegram:
      return telegramAccessTokenService(body, investorId);
    default:
      throw new BadRequestError(BadRequestErrorKeys.NotValidDataProvided);
  }
};

export const disconnectSocials = async (socialsType: SocialTypesEnum, investorId) => {
  switch (socialsType) {
    case SocialTypesEnum.Discord:
      return discordDisconnectUserService(investorId);
    case SocialTypesEnum.Telegram:
      return telegramDisconnectUserService(investorId);
    default:
      throw new BadRequestError(BadRequestErrorKeys.NotValidDataProvided);
  }
};

export const socialsBodyValidator = (entryType: SocialTypesEnum, body) => {
  switch (entryType) {
    case SocialTypesEnum.Discord:
      return bodyValidator(DiscordEntryDto, body);
    case SocialTypesEnum.Telegram:
      return bodyValidator(TelegramEntryDto, body);

    default:
      throw new NotFoundError(NotFoundErrorKeys.NotFound, `entryType: ${entryType} is not implemented`);
  }
};
