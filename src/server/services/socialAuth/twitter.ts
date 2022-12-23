import { SocialConnectionError } from '../../../shared/errors/SocialConnectionError';
import { loyaltyProjectProgressService } from '../../../shared/services/loyalty/loyaltyProgramProgressService';
import { TwitterEntryDto } from '../../types/dto/entry/twitterDto';
import { undoneActiveTasksWithAdditionalProgram } from '../loyalty/loyaltyProjectProgress';
import { twitterApiService, twitterTokenService } from './../../../shared/services/socials/twitter';

export const twitterGetLoginUrlService = () => {
  return twitterApiService.fetchAuthUrl();
};

export const twitterGetAuthTokenAndUserService = async (twitterOauthDto: TwitterEntryDto, investorId: number) => {
  const twitterOathData = await twitterApiService.fetchAuthData(twitterOauthDto);

  const existedTwitterToken = await twitterTokenService.getByInvestorId(investorId);

  if (!existedTwitterToken) {
    const accountUsed = await twitterTokenService.isAccountUsed(twitterOathData.results.user_id);
    if (accountUsed) throw new SocialConnectionError('Account already in use', twitterOathData.results.screen_name);
    await twitterTokenService.create({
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
  const twitterToken = await twitterTokenService.getByInvestorId(investorId);
  if (!twitterToken) throw new Error('User does not have twitter token');

  const loyaltyProgresses = await loyaltyProjectProgressService.getByInvestorId(investorId);

  loyaltyProgresses.map(async (progress) => {
    const { updatedProgress, isChanged } = await undoneActiveTasksWithAdditionalProgram(progress);
    if (isChanged) await loyaltyProjectProgressService.update(updatedProgress);
  });

  await twitterTokenService.delete(twitterToken);
};
