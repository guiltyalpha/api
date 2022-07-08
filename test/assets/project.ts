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
