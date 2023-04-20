export const createInvestor = () => {
  const base = {
    wallet: null,
    createdAt: '2023-03-01 11:59:58.721584',
    updatedAt: '2023-03-01 11:59:58.721584',
    nonce: '50898f46-442e-4d7f-8960-4f7919119539',
    username: 'testUser123',
    analytics_id: 'randomAnalyticsId',
  };
  return {
    ...base,
  };
};

interface UserAssetInterface {
  investorId?: number;
}

export const createTwitterUser = (twitterUserData?: UserAssetInterface) => {
  const base = {
    twitterId: 12345,
    twitterUsername: 'testTwitterUserUsername',
    createdAt: '2023-03-01 11:59:58.721584',
    investorId: 1,
  };
  return {
    ...base,
    ...twitterUserData,
  };
};

export const createGoogleUser = (googleUserData?: UserAssetInterface) => {
  const base = {
    googleId: '12345',
    googleUsername: 'testGoogleUserUsername',
    email: '93a89778c25f079e6aa75f36d8894906:14d7340fcfc0da321a42f59d25f36b412bfe26056d',
    createdAt: '2023-03-01 11:59:58.721584',
    investorId: 1,
  };
  return {
    ...base,
    ...googleUserData,
  };
};
