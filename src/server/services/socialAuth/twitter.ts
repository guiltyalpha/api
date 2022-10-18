import { TwitterOauthDto } from '../../types/dto/auth/twitter';
import {
  twitterGenerateLoginUrlService,
  twitterGetOauthTokenAndUserService,
} from './../../../shared/services/socials/twitter';

export const twitterGetLoginUrlService = async () => {
  const authObject = await twitterGenerateLoginUrlService();

  return authObject;
};

export const twitterGetAuthTokenAndUserService = async (twitterOauthDto: TwitterOauthDto, wallet: string) => {
  const user = await twitterGetOauthTokenAndUserService(twitterOauthDto, wallet);
  return user;
};
