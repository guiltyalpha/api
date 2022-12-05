export const events = {
  valid: {
    type: 'Wallet Connect',
    cookieAG: 'test_cookieAG',
    cookieGA: 'test_cookieGA',
    fromAddress: 'null',
    currentPageName: 'PAGE',

    ipAddress: '192.168.33.33',
    lang: 'en',
    timezone: 'GMT',
    userAgent: 'ddd',
    country: 'USA',
    previousPage: 'test',

    walletConnected: true,
    walletVerifyed: true,
    walletType: 'Meta',
    walletAddress: '0x877eAsdfsCA6CA6',
    email: 'eml@gmail.com',
    pushNotofocationId: 'someId',
  },
  notValid: {
    type: 'wallet_connect',
    cookieGA: null,
    fromAddress: null,
    currentPageName: 'PAGE',

    ipAddress: null,
    lang: 'en',
    timezone: 'GMT',
    userAgent: 'ddd',
    country: 'USA',

    walletType: 'Meta',
    walletAddress: '0x877eAsdfsCA6CA6',
    email: 'eml@gmail.com',
    pushNotofocationId: 'someId',
  },
};
