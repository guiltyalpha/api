import { SocialConnectionError } from '../../../shared/errors/SocialConnectionError';
import { loyaltyProjectProgressModel } from '../../../db/models/loyaltyProgramProgressModel';
import { twitterTokenModel } from '../../../db/models/twitterTokenModel';
import { TwitterEntryDto } from '../../types/dto/entry/twitterDto';
import { undoneActiveTasksWithAdditionalProgram } from '../loyalty/loyaltyProjectProgress';
import { twitterApiService } from '../../../shared/services/apis/twitter/twitterApiService';

export const twitterGetLoginUrlService = () => {
  return twitterApiService.fetchAuthUrl();
};

export const twitterGetAuthTokenAndUserService = async (twitterOauthDto: TwitterEntryDto, investorId: number) => {
  const twitterOathData = await twitterApiService.fetchAuthData(twitterOauthDto);

  const existedTwitterToken = await twitterTokenModel.getByInvestorId(investorId);

  if (!existedTwitterToken) {
    const isTwitterAccountUsed = await twitterTokenModel.getAllByTwitterId(twitterOathData.results.user_id);

    const newAccount = isTwitterAccountUsed.find((acc) => acc.investor?.username); // old users don't have a username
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
  if (!twitterToken) throw new Error('User does not have twitter token');

  const loyaltyProgresses = await loyaltyProjectProgressModel.getByInvestorId(investorId);

  loyaltyProgresses.map(async (progress) => {
    const { updatedProgress, isChanged } = await undoneActiveTasksWithAdditionalProgram(progress);
    if (isChanged) await loyaltyProjectProgressModel.update(updatedProgress);
  });

  await twitterTokenModel.delete(twitterToken);
};
