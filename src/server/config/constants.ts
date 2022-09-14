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
    nonceTemplate: (address, nonce) =>
      `Welcome to AlphaGuilty! \n\nClick to sign in and accept the AlphaGuilty Terms of Service: \nhttps://alphaguilty.io/terms-and-condition \n\nThis request will not trigger a blockchain transaction or cost any gas fees. \n\nYour authentication status will reset after 24 hours. \n\nWallet address: \n${address} \n\nNonce: \n${nonce}`,
  },
};
