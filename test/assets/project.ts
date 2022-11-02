const NOW = new Date();

export const assetProjectDates = {
  projectStart: new Date(NOW.getTime() - 10 * 24 * 60 * 60 * 1000),
  projectEndClosed: new Date(NOW.getTime() - 1 * 24 * 60 * 60 * 1000),
  projectEndOpened: new Date(NOW.getTime() + 10 * 24 * 60 * 60 * 1000),

  projectWhitelistStart: new Date(NOW.getTime() + 5 * 24 * 60 * 60 * 1000),
  projectWhitelistEnd: new Date(NOW.getTime() + 10 * 24 * 60 * 60 * 1000),

  subscribeStart: new Date(NOW.getTime() - 10 * 24 * 60 * 60 * 1000),
  subscribeEndOpened: new Date(NOW.getTime() + 1 * 24 * 60 * 60 * 1000),
  subscribeEndClosed: new Date(NOW.getTime() - 1 * 24 * 60 * 60 * 1000),

  socialTask: new Date(),
};

export enum AssetProjectType {
  closed = 'closed',
  active = 'active',
  whitelistOpen = 'whitelistOpen',
  whitelistClosed = 'whitelistClosed',
}

export const createProject = (projectType: AssetProjectType) => {
  switch (projectType) {
    case AssetProjectType.active:
    case AssetProjectType.closed:
      return {
        ...baseInfo,
        ...creatingInfo(projectType),
        ...projectDates(projectType),
      };

    case AssetProjectType.whitelistOpen:
    case AssetProjectType.whitelistClosed:
      return {
        ...baseInfo,
        ...creatingInfo(projectType),
        ...projectDates(projectType),
        ...whitelistInfo,
      };
  }
};

export const failedCreateProject = () => baseInfo;

export const saveProject = (projectType: AssetProjectType, id: number, linkTitle: string) => {
  switch (projectType) {
    case AssetProjectType.active:
    case AssetProjectType.closed:
      return {
        ...baseInfo,
        ...savingInfo(projectType, id, linkTitle),
        ...projectDates(projectType),
      };

    case AssetProjectType.whitelistOpen:
    case AssetProjectType.whitelistClosed:
      return {
        ...baseInfo,
        ...savingInfo(projectType, id, linkTitle),
        ...projectDates(projectType),
        whitelistProjectInfo: 'Some info about project on whitelist page',
        whitelistBasicInfo: 'Some info about whitelist',
      };
  }
};

export const expectedProject = (projectType: AssetProjectType, projectId: number) => {
  return {
    id: projectId,
    backgroundImage: `https://cnlp-public-dev.s3.amazonaws.com/random.png`,
    tokenAvatar: `https://cnlp-public-dev.s3.amazonaws.com/000`,
    bucket: 'cnlp-public-dev',
    projectCurrencyIcon: `https://cnlp-public-dev.s3.amazonaws.com/random.png`,
    projectName: `testProjectName-${projectType}`,
    status: getProjectStatus(projectType),
    sales: [],
    isNFT: false,
    chainId: 4,
    withWhitelist: [AssetProjectType.whitelistOpen, AssetProjectType.whitelistClosed].includes(projectType),
    ...baseInfo,
    ...projectDates(projectType),
  };
};

export const expectedMainProject = (projectType: AssetProjectType, projectId: number, linkTitle: string) => {
  return {
    id: projectId,
    linkTitle,
    hardcap: 0,
    projectCurrency: 'SHOT',
    projectName: `testProjectName-${projectType}`,
    shortDescription: 'All in one financial service for businesses',
    previewImage: 'https://cnlp-public-dev.s3.amazonaws.com/random.png',
    network: 'RINKEBY',
    isNFT: false,
    status: getProjectStatus(projectType),
    ...projectDates(projectType),
  };
};

export const getProjectStatus = (projectType: AssetProjectType) => {
  switch (projectType) {
    case AssetProjectType.active:
      return 'Sale';
    case AssetProjectType.closed:
      return 'Ended';
    case AssetProjectType.whitelistOpen:
      return 'Whitelisting Open';
    case AssetProjectType.whitelistClosed:
      return 'Whitelisting Closed';

    default:
      return null;
  }
};

const projectDates = (projectType: AssetProjectType) => {
  switch (projectType) {
    case AssetProjectType.active:
    case AssetProjectType.closed:
      return {
        projectStartAt: assetProjectDates.projectStart.toISOString(),
        projectEndAt:
          projectType === AssetProjectType.closed
            ? assetProjectDates.projectEndClosed.toISOString()
            : assetProjectDates.projectEndOpened.toISOString(),
        subscribeStartAt: null,
        subscribeEndAt: null,
      };
    case AssetProjectType.whitelistOpen:
    case AssetProjectType.whitelistClosed:
      return {
        projectStartAt: assetProjectDates.projectWhitelistStart.toISOString(),
        projectEndAt: assetProjectDates.projectWhitelistStart.toISOString(),
        subscribeStartAt: assetProjectDates.subscribeStart.toISOString(),
        subscribeEndAt:
          projectType === AssetProjectType.whitelistClosed
            ? assetProjectDates.projectEndClosed.toISOString()
            : assetProjectDates.projectEndOpened.toISOString(),
      };
  }
};

const baseInfo = {
  projectAddress: '0x533fE4A041512Eb79932aAeD1ECC2Dc36451302D',
  projectDescription: 'test project description',
  projectCurrency: 'SHOT',
  projectCurrencyAddress: '0x8B4558c020785287608D74DD819c4945dBdDF1Cb',
  shortDescription: 'All in one financial service for businesses',
  tokenSymbol: 'AMPR',
  showStickyMenu: false,
  participateButton: null,
  media: [
    {
      twitter: 'https://twitter.com/test',
      facebook: 'https://www.facebook.com/test',
      linkedin: 'https://www.linkedin.com/company/test/',
      telegram: 'https://t.me/test',
      projectSite: 'https://projectSite.com',
    },
  ],
};

const creatingInfo = (projectType: AssetProjectType) => {
  return {
    projectName: `testProjectName-${projectType}`,
    projectType: 'IDO',
    projectCurrencyIcon: 'random.png',
    network: 'RINKEBY',
    tokenAddress: '0x35c5568861BcE3C638fA69ba544f749C3112C106',
    backgroundImage: 'random.png',
    avatar: '000',
    linkTitle: `${projectType}-${process.hrtime()}`,
    previewImage: 'random.png',
  };
};

const savingInfo = (projectType: AssetProjectType, id: number, linkTitle: string) => {
  return {
    id,
    linkTitle,
    projectName: `testProjectName-${projectType}`,
    projectType: 'IDO',
    projectCurrencyIcon: 'random.png',
    network: 'RINKEBY',
    tokenAddress: '0x35c5568861BcE3C638fA69ba544f749C3112C106',
    backgroundImage: 'random.png',
    avatar: '000',
    previewImage: 'random.png',
    projectCurrencyDecimals: 0,
    tokenDecimals: 0,
    sales: [],
    socialTasks: [],
    whitelistBasicInfo: null,
    whitelistProjectInfo: null,
  };
};

const whitelistInfo = {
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

export const updateProjectFields = {
  projectName: 'updatedTestProjectNameWithWhitelist',
  projectDescription: 'updated test project description',
  showStickyMenu: true,
};

export const createSocialTask = (projectId?: number) => {
  const data = {
    socialMedia: 'reddit',
    taskTitle: 'some title',
    taskDescription: 'some description',
    actionTitle: 'subscribe',
    actionLink: 'randomlink',
  };

  if (projectId) return { ...data, projectId };

  return data;
};

export const failedCreateSocialTask = {
  taskDescription: 1111,
  actionTitle: 222,
  actionLink: 3333,
};

export const updateSocialTask = {
  taskTitle: 'updated title',
  taskDescription: 'updated description',
};

export const savedWhitelistInfo = (projectId: number, socialTaskId: number, createdAt: string) => {
  return {
    projectId,
    projectName: 'testProjectName-whitelistOpen',
    projectInfo: 'Some info about project on whitelist page',
    basicInfo: 'Some info about whitelist',
    socialTasks: [
      {
        id: socialTaskId,
        socialMedia: 'reddit',
        taskTitle: 'some title',
        taskDescription: 'some description',
        actionTitle: 'subscribe',
        actionLink: 'randomlink',
        createdAt,
        projectId,
      },
    ],
  };
};
