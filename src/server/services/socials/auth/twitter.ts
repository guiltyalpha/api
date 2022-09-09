import { OAuth } from 'oauth';

import { getConfig } from '../../../config';
import { constants } from '../../../config/constants';
import { TwitterLoginDto, TwitterOauthDto } from '../../../types/dto/auth/twitter';
import { TwitterAuthorizedResponse, TwitterOAuthRequestToken } from '../../../types/interfaces/auth';

const { TWITTER_CONSUMER_API_KEY, TWITTER_CONSUMER_API_SECRET_KEY, TWITTER_CALLBACK_URL } = getConfig();

const oauthConsumer = new OAuth(
  constants.twitter.requestUrl,
  constants.twitter.accessTokenUrl,
  TWITTER_CONSUMER_API_KEY,
  TWITTER_CONSUMER_API_SECRET_KEY,
  constants.twitter.apiVersion,
  TWITTER_CALLBACK_URL,
  constants.twitter.encription,
);

const getOAuthRequestToken = (): Promise<TwitterOAuthRequestToken> => {
  return new Promise((resolve, reject) => {
    oauthConsumer.getOAuthRequestToken(function (error, oauthRequestToken, oauthRequestTokenSecret, results) {
      return error
        ? reject(new Error('Error getting OAuth request token'))
        : resolve({ oauthRequestToken, oauthRequestTokenSecret, results });
    });
  });
};

const getOAuthAccessTokenWith = async (
  oauthRequestToken: string,
  oauthRequestTokenSecret: string,
  oauthVerifier: string,
): Promise<TwitterAuthorizedResponse> => {
  return new Promise((resolve, reject) => {
    oauthConsumer.getOAuthAccessToken(
      oauthRequestToken,
      oauthRequestTokenSecret,
      oauthVerifier,
      function (error, oauthAccessToken: string, oauthAccessTokenSecret: string, results) {
        return error
          ? reject(new Error('Error getting OAuth access token'))
          : resolve({ oauthAccessToken, oauthAccessTokenSecret, results });
      },
    );
  });
};

export const twitterLoginService = async (): Promise<TwitterLoginDto> => {
  const { oauthRequestToken, oauthRequestTokenSecret } = await getOAuthRequestToken();

  return {
    authorizationUrl: constants.twitter.authorizationUrl + oauthRequestToken,
    oauthRequestToken,
    oauthRequestTokenSecret,
  };
};

export const twitterOauthService = async (twitterOauthDto: TwitterOauthDto) => {
  const { results } = await getOAuthAccessTokenWith(
    twitterOauthDto.oauthRequestToken,
    twitterOauthDto.oauthRequestTokenSecret,
    twitterOauthDto.oauthVerifier,
  );

  return {
    userId: results.user_id,
    name: results.screen_name,
  };
};
