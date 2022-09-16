export const constants = {
  twitter: {
    authorizeUrl: 'https://twitter.com/i/oauth2/authorize',
    getTokenUrl: 'https://api.twitter.com/2/oauth2/token',
    getUserUrl: 'https://api.twitter.com/2/users/me',
    getFollowersUrl: 'https://api.twitter.com/2/users/me',
    scope: 'offline.access%20tweet.read%20users.read%20follows.read',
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
  reflinkAlgorithm: 'aes-256-cbc',
};
