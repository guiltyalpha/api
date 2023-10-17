import { BadRequestError, BadRequestErrorKeys, ConflictError, ConflictErrorKeys } from '../../errors';
import { taskProgressModel, twitterTokenModel, walletUserModel } from '../../../db/models';
import { TwitterEntryDto } from '../../../db/types/interfaces/entry/twitterDto';
import { twitterApiService } from '../../services/apis/twitterApiService';
import { LoyaltyTaskType } from '../../../db/types/interfaces/loyalty';
import { In, Raw } from 'typeorm';
import { NotFoundError, NotFoundErrorKeys } from '../../errors/NotFoundError';
import { countLoginConnections } from '.';

export const twitterGetLoginUrlService = () => {
  return twitterApiService.fetchAuthUrl();
};

export const twitterGetAuthTokenAndUserService = async (twitterOauthDto: TwitterEntryDto, investorId: number) => {
  const twitterOathData = await twitterApiService.fetchAuthData(twitterOauthDto);

  const investorHasTwitterToken = await twitterTokenModel.getByInvestorId(investorId);

  if (!investorHasTwitterToken) {
    const isTwitterTokenUsed = await twitterTokenModel.getAllByTwitterId(twitterOathData.results.user_id);

    const newAccount = isTwitterTokenUsed.find((acc) => acc.investor?.username); // old users don't have a username
    if (newAccount)
      throw new ConflictError(ConflictErrorKeys.AccountAlreadyExists, twitterOathData.results.screen_name);

    await twitterTokenModel.create({
      investorId,
      twitterId: twitterOathData.results.user_id,
      twitterUsername: twitterOathData.results.screen_name,
      oauthAccessToken: twitterOathData.oauthAccessToken,
      oauthAccessTokenSecret: twitterOathData.oauthAccessTokenSecret,
    });
  }

  return {
    twitterId: twitterOathData.results.user_id,
    username: twitterOathData.results.screen_name,
  };
};

export const twitterDisconnectUserService = async (investorId: number) => {
  const countConnections = await countLoginConnections(investorId);
  if (countConnections === 1) {
    throw new BadRequestError(BadRequestErrorKeys.NotValidDataProvided, 'You cannot disable the only login method');
  }

  const twitterToken = await twitterTokenModel.getByInvestorId(investorId);

  if (!twitterToken)
    throw new NotFoundError(NotFoundErrorKeys.NotFound, 'User does not have twitter token or twitter user');

  const questTwitterTasks = await taskProgressModel.getByConditionsWithRelations(
    {
      investorId,
      loyaltyTask: {
        type: In([
          LoyaltyTaskType.MentionTwitter,
          LoyaltyTaskType.ReTweetQuoteTwitter,
          LoyaltyTaskType.FollowTwitter,
          LoyaltyTaskType.TweetTwitter,
          LoyaltyTaskType.ReTweetTwitter,
        ]),
        endAt: Raw((alias) => `(${alias} > NOW() OR ${alias} IS NULL)`),
      },
    },
    ['loyaltyTask'],
  );

  await taskProgressModel.removeTaskProgresses(questTwitterTasks);

  await twitterTokenModel.delete(twitterToken);
};
