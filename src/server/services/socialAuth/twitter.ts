import { TwitterOauthDto } from '../../types/dto/auth/twitter';
import {
  twitterGenerateLoginUrlService,
  twitterGetOauthTokenAndUserService,
} from './../../../shared/services/socials/twitter';

export const twitterGetLoginUrlService = async () => {
  const authorizationUrl = await twitterGenerateLoginUrlService();

  return { authorizationUrl };
};

export const twitterGetAuthTokenAndUserService = async (twitterOauthDto: TwitterOauthDto, wallet: string) => {
  const user = await twitterGetOauthTokenAndUserService(twitterOauthDto.code, wallet);
  return user;
};
