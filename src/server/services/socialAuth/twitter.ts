import { twitterTokenService } from '../../../shared/services/socials/twitterTokenService';
import { TwitterEntryDto } from '../../types/dto/entry/twitterDto';
import {
  twitterGenerateLoginUrlService,
  twitterGetOauthTokenService,
} from './../../../shared/services/socials/twitter';

export const twitterGetLoginUrlService = async () => {
  const authObject = await twitterGenerateLoginUrlService();

  return authObject;
};

export const twitterGetAuthTokenAndUserService = async (twitterOauthDto: TwitterEntryDto, investorId: number) => {
  const twitterOathData = await twitterGetOauthTokenService(twitterOauthDto);

  const existedTwitterToken = await twitterTokenService.getByInvestorId(investorId);

  if (!existedTwitterToken) {
    await twitterTokenService.create({
      investorId,
      twitterId: twitterOathData.results.user_id,
      oauthAccessToken: twitterOathData.oauthAccessToken,
      oauthAccessTokenSecret: twitterOathData.oauthAccessTokenSecret,
    });
  }

  return {
    twitterId: twitterOathData.results.user_id,
    username: twitterOathData.results.screen_name,
  };
};
