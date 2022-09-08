export const constants = {
  twitter: {
    requestUrl: 'https://twitter.com/oauth/request_token',
    accessTokenUrl: 'https://twitter.com/oauth/access_token',
    apiVersion: '1.0A',
    encription: 'HMAC-SHA1',
    authorizationUrl: 'https://api.twitter.com/oauth/authorize?oauth_token=',
  },
  discord: {
    oauthTokenUrl: 'https://discord.com/api/oauth2/token',
    grandType: 'authorization_code',
  },
  jwt: {
    expiresIn: '1440m',
  },
};
