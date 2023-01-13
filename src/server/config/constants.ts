export const constants = {
  jwt: {
    expiresIn: '1440m',
    nonceTemplate: (address, nonce) =>
      `Welcome to AlphaGuilty! \n\nClick to sign in and accept the AlphaGuilty Terms of Service: \nhttps://alphaguilty.io/terms-and-condition \n\nThis request will not trigger a blockchain transaction or cost any gas fees. \n\nYour authentication status will reset after 24 hours. \n\nWallet address: \n${address} \n\nNonce: \n${nonce}`,
  },
  reflinkAlgorithm: 'aes-256-cbc',
  smsRequestsLimit: 10,
};
