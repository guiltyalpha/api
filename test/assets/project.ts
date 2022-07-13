enum AssetProjectType {
  closed = 'closed',
  active = 'active',
  whitelistOpen = 'whitelistOpen',
  whitelistClosed = 'whitelistClosed',
}

export const createProject = (projectType: AssetProjectType) => {
  switch (projectType) {
    case AssetProjectType.active:
    case AssetProjectType.closed:
      return { ...baseInfo(projectType), ...projectDates(projectType) };
    case AssetProjectType.whitelistOpen:
    case AssetProjectType.whitelistClosed:
      return { ...baseInfo(projectType), ...projectDates(projectType) };
  }
};

const projectDates = (projectType: AssetProjectType) => {
  const today = new Date();

  const projectStartDate = new Date(today.getTime() - 31 * 24 * 60 * 60 * 1000);
  const projectEndDate = new Date(
    projectType === AssetProjectType.closed
      ? today.getTime() - 1 * 24 * 60 * 60 * 1000 // minus one day from today
      : today.getTime() + 31 * 24 * 60 * 60 * 1000, // add one 31 day from today
  );

  return {
    projectStartAt: projectStartDate.toISOString(),
    projectEndAt: projectEndDate.toISOString(),
  };
};

const baseInfo = (projectType: AssetProjectType) => {
  return {
    projectName: `testProjectName-${projectType}`,
    projectType: 'IDO',
    projectAddress: '0x533fE4A041512Eb79932aAeD1ECC2Dc36451302D',
    projectDescription: 'test project description',
    projectCurrency: 'SHOT',
    projectCurrencyAddress: '0x8B4558c020785287608D74DD819c4945dBdDF1Cb',
    projectCurrencyIcon: 'random.png',
    shortDescription: 'All in one financial service for businesses',
    network: 'RINKEBY',
    tokenSymbol: 'AMPR',
    tokenAddress: '0x35c5568861BcE3C638fA69ba544f749C3112C106',
    backgroundImage: 'random.png',
    avatar: '000',
    showStickyMenu: false,
    participateButton: null,
    linkTitle: `${projectType}-${process.hrtime()}`,
    previewImage: 'random.png',
    media: {
      twitter: 'https://twitter.com/test',
      facebook: 'https://www.facebook.com/test',
      linkedin: 'https://www.linkedin.com/company/test/',
      telegram: 'https://t.me/test',
      projectSite: 'https://projectSite.com',
    },
  };
};

export const createProjectWithWhitelist = () => {
  return {
    projectName: 'testProjectNameWithWhitelist',
    projectType: 'IDO',
    projectAddress: '0x533fE4A041512Eb79932aAeD1ECC2Dc36451302D',
    projectDescription: 'test project description',
    projectCurrency: 'SHOT',
    projectCurrencyAddress: '0x8B4558c020785287608D74DD819c4945dBdDF1Cb',
    projectCurrencyIcon: 'random.png',
    projectStartAt: '2022-03-30',
    projectEndAt: '2022-07-30',
    shortDescription: 'All in one financial service for businesses',

    network: 'RINKEBY',

    tokenSymbol: 'AMPR',
    tokenAddress: '0x35c5568861BcE3C638fA69ba544f749C3112C106',

    backgroundImage: 'random.png',
    avatar: '000',
    showStickyMenu: false,
    participateButton: null,
    linkTitle: `test-${process.hrtime()}`,
    previewImage: 'random.png',

    media: {
      twitter: 'https://twitter.com/test',
      facebook: 'https://www.facebook.com/test',
      linkedin: 'https://www.linkedin.com/company/test/',
      telegram: 'https://t.me/test',
      projectSite: 'https://projectSite.com',
    },

    subscribeStartAt: '2022-06-01',
    subscribeEndAt: '2022-07-01',
    whitelistProjectInfo: 'Some info about project on whitelist page',
    whitelistBasicInfo: 'Some info about whitelist',
    socialTasks: [
      {
        socialMedia: 'telegram',
        taskTitle: 'Join',
        taskDescription: 'Lorem ipsum',
        actionTitle: 'Join',
        actionLink: 'https://link',
      },
      {
        socialMedia: 'facebook',
        taskTitle: 'Share post',
        taskDescription: 'Lorem ipsum',
        actionTitle: 'Share',
        actionLink: 'https://link',
      },
    ],
  };
};
export const createProjectForSale = () => {
  return {
    projectName: 'testProjectNameWithWhitelist',
    projectType: 'IDO',
    projectAddress: '0x533fE4A041512Eb79932aAeD1ECC2Dc36451302D',
    projectDescription: 'test project description',
    projectCurrency: 'SHOT',
    projectCurrencyAddress: '0x8B4558c020785287608D74DD819c4945dBdDF1Cb',
    projectCurrencyIcon: 'random.png',
    projectStartAt: '2022-03-30',
    projectEndAt: '2022-07-30',
    shortDescription: 'All in one financial service for businesses',

    network: 'RINKEBY',

    tokenSymbol: 'AMPR',
    tokenAddress: '0x35c5568861BcE3C638fA69ba544f749C3112C106',

    backgroundImage: 'random.png',
    avatar: '000',
    showStickyMenu: false,
    linkTitle: `test-${process.hrtime()}`,
    previewImage: 'random.png',

    media: {
      twitter: 'https://twitter.com/test',
      facebook: 'https://www.facebook.com/test',
      linkedin: 'https://www.linkedin.com/company/test/',
      telegram: 'https://t.me/test',
      projectSite: 'https://projectSite.com',
    },
  };
};

export const savedProject = [
  {
    id: 0,
    hardcap: 0,
    projectCurrency: 'SHOT',
    projectEndAt: '2022-07-30T00:00:00.000Z',
    projectStartAt: '2022-03-30T00:00:00.000Z',
    projectName: 'testProjectNameWithWhitelist',
    subscribeEndAt: null,
    subscribeStartAt: null,
    shortDescription: 'All in one financial service for businesses',
    previewImage: 'https://cnlp-public-dev.s3.amazonaws.com/random.png',
    linkTitle: 'test-715097,726025666',
    status: 'Sale',
    network: 'RINKEBY',
    isNFT: false,
  },
];

export const projectByLink = {
  backgroundImage: 'https://cnlp-public-dev.s3.amazonaws.com/random.png',
  id: 0,
  media: {
    twitter: 'https://twitter.com/test',
    facebook: 'https://www.facebook.com/test',
    linkedin: 'https://www.linkedin.com/company/test/',
    telegram: 'https://t.me/test',
    projectSite: 'https://projectSite.com',
  },
  projectDescription: 'test project description',
  projectName: 'testProjectNameWithWhitelist',
  shortDescription: 'All in one financial service for businesses',
  subscribeEndAt: null,
  subscribeStartAt: null,
  projectStartAt: '2022-03-30T00:00:00.000Z',
  projectEndAt: '2022-07-30T00:00:00.000Z',
  participateButton: null,
  bucket: 'cnlp-public-dev',
  isNFT: false,
  projectCurrency: 'SHOT',
  projectCurrencyAddress: '0x8B4558c020785287608D74DD819c4945dBdDF1Cb',
  tokenAvatar: 'https://cnlp-public-dev.s3.amazonaws.com/000',
  tokenSymbol: 'AMPR',
  projectAddress: '0x533fE4A041512Eb79932aAeD1ECC2Dc36451302D',
  showStickyMenu: false,
  chainId: 4,
  projectCurrencyIcon: 'https://cnlp-public-dev.s3.amazonaws.com/random.png',
  status: 'Sale',
  sales: [],
  withWhitelist: false,
};

export const updateProjectFields = {
  projectName: 'updatedTestProjectNameWithWhitelist',
  projectDescription: 'updated test project description',
  showStickyMenu: true,
};

export const createSocialTaskForWhitelistedProject = {
  socialMedia: 'reddit',
  taskTitle: 'some title',
  taskDescription: 'some description',
  actionTitle: 'subscribe',
  actionLink: 'randomlink',
};

export const updateSocialTaskForWhitelistedProject = {
  taskTitle: 'updated title',
  taskDescription: 'updated description',
};
