import { TwitterEntryDto } from '../../types/dto/entry/twitterDto';
import { twitterApiService, twitterTokenService } from './../../../shared/services/socials/twitter';

export const twitterGetLoginUrlService = () => {
  return twitterApiService.fetchAuthUrl();
};

export const twitterGetAuthTokenAndUserService = async (twitterOauthDto: TwitterEntryDto, investorId: number) => {
  const twitterOathData = await twitterApiService.fetchAuthData(twitterOauthDto);

  const existedTwitterToken = await twitterTokenService.getByInvestorId(investorId);

  if (!existedTwitterToken) {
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

  await twitterTokenService.delete(twitterToken);
};
