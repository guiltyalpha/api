import { SocialConnectionError } from '../../errors';
import { loyaltyProjectProgressModel } from '../../../db/models/loyaltyProgramProgressModel';
import { questProgressModel, twitterTokenModel } from '../../../db/models';
import { TwitterEntryDto } from '../../types/dto/entry/twitterDto';
import { undoneActiveTasksWithAdditionalProgram } from '../loyalty/loyaltyProjectProgress';
import { twitterApiService } from '../../services/apis/twitterApiService';
import { twitterUserModel } from '../../../db/models/twitterUserModel';
import { questCompletedTwitterUnlimitedTasksModel } from '../../../db/models/questCompletedTwitterUnlimitedTasksModel';
import { questCompletedTasksModel } from '../../../db/models/questCompletedTasksModel';
import { LoyaltyTaskType } from '../../types/interfaces/loyalty';

export const twitterGetLoginUrlService = () => {
  return twitterApiService.fetchAuthUrl();
};

export const twitterGetAuthTokenAndUserService = async (twitterOauthDto: TwitterEntryDto, investorId: number) => {
  const twitterOathData = await twitterApiService.fetchAuthData(twitterOauthDto);

  const investorHasTwitterToken = await twitterTokenModel.getByInvestorId(investorId);

  if (!investorHasTwitterToken) {
    const isTwitterTokenUsed = await twitterTokenModel.getAllByTwitterId(twitterOathData.results.user_id);

    const newAccount = isTwitterTokenUsed.find((acc) => acc.investor?.username); // old users don't have a username
    if (newAccount) throw new SocialConnectionError('Account already in use', twitterOathData.results.screen_name);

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
  const twitterToken = await twitterTokenModel.getByInvestorId(investorId);

  if (!twitterToken) throw new Error('User does not have twitter token or twitter user');

  const questTwitterTasks = await questCompletedTwitterUnlimitedTasksModel.getByInvestorId(investorId);

  for (const questTwitterTask of questTwitterTasks) {
    await questProgressModel.decrementEarnedPoints(
      questTwitterTask.questProgressId,
      questTwitterTask.unlimitedEarnedPoints,
    );

    await questCompletedTwitterUnlimitedTasksModel.deleteOneById(questTwitterTask.id);
  }

  const questCompletedTasks = await questCompletedTasksModel.getByInvestorId(investorId);
  for (const questCompletedTask of questCompletedTasks) {
    if (
      questCompletedTask.loyaltyTask.type == LoyaltyTaskType.FollowTwitter ||
      questCompletedTask.loyaltyTask.type == LoyaltyTaskType.TweetTwitter
    ) {
      await questProgressModel.decrementEarnedPoints(
        questCompletedTask.questProgressId,
        questCompletedTask.loyaltyTask.points,
      );

      await questCompletedTasksModel.delete(questCompletedTask.id);
    }
  }

  await twitterTokenModel.delete(twitterToken);
};
