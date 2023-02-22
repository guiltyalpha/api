import { LoyaltyProject } from '../../src/db/entity';

export enum AssetLoyaltyProjectType {
  Expired = 'expired',
  Active = 'active',
}

export const createLoyaltyProject = (projectType: AssetLoyaltyProjectType, partners?) => {
  return {
    ...baseInfo,
    ...uniqueCreatingInfo(projectType),
    ...getDates(projectType),
    partnerProjects: partners || [],
  };
};

export const updatedLoyaltyProject = {
  projectDescription: 'updatedTestLoyaltyProjectDescription',
  backgroundImage: 'updatedTestBackgroundImage',
  avatar: 'updatedTestAvatar',
};

export const expectedLoyaltyProject = (
  loyaltyProject: LoyaltyProject,
  status?: string | undefined,
  rewards?: any | undefined,
) => {
  return {
    startAt: loyaltyProject.startAt.toISOString(),
    endAt: loyaltyProject.endAt.toISOString(),
    linkTitle: loyaltyProject.linkTitle,
    name: loyaltyProject.projectName,
    partnerProjects: [],
    rewards,
    status,
    title: loyaltyProject.title,
  };
};

export const frontendLoyaltyTask = (
  loyaltyProject: LoyaltyProject,
  tasks: { total: number; done: number } = { total: 0, done: 0 },
  points: { total: number; available: number; earned: number } = { total: 0, available: 0, earned: 0 },
  taskTypes: string[] = [],
) => {
  return {
    id: loyaltyProject.id,
    startAt: loyaltyProject.startAt.toISOString(),
    endAt: loyaltyProject.endAt.toISOString(),
    linkTitle: loyaltyProject.linkTitle,
    projectName: loyaltyProject.projectName,
    tasks,
    points,
    taskTypes,
    backgroundImage: `https://cnlp-public-dev.s3.amazonaws.com/${loyaltyProject.backgroundImage}`,
    bucket: 'cnlp-public-dev',
    previewImage: `https://cnlp-public-dev.s3.amazonaws.com/${loyaltyProject.previewImage}`,
    projectDescription: loyaltyProject.projectDescription,
    shortDescription: loyaltyProject.shortDescription,
  };
};

export const failedCreateLoyaltyProject = {
  projectDescription: 124,
  backgroundImage: 123 + 'testBackgroundImage',
  avatar: undefined,
};

const uniqueCreatingInfo = (type: AssetLoyaltyProjectType) => {
  return {
    projectName: `LoyaltyProject-${type}-${process.hrtime()}`,
    linkTitle: `${type}-${process.hrtime()}`,
  };
};

const baseInfo = {
  projectDescription: 'testLoyaltyProjectDescription',
  backgroundImage: 'testBackgroundImage',
  avatar: 'testAvatar',
  localizationId: `${Date.now().toString(36)} - ${Math.random().toString(36).substring(2)}`,
  media: [
    {
      telegram: 'string',
      discord: 'string',
      instagram: 'string',
      twitter: 'string',
    },
  ],
  shortDescription: 'string',
  previewImage: 'string',
  complited: false,
  tokensAmount: 1000,
};

const getDates = (type: AssetLoyaltyProjectType) => {
  switch (type) {
    case AssetLoyaltyProjectType.Active:
      return {
        startAt: assetProjectDates.start,
        endAt: assetProjectDates.endActive,
      };
    case AssetLoyaltyProjectType.Expired:
      return {
        startAt: assetProjectDates.start,
        endAt: assetProjectDates.endExpired,
      };
  }
};

const NOW = new Date();

const assetProjectDates = {
  start: new Date(NOW.getTime() - 10 * 24 * 60 * 60 * 1000),
  endExpired: new Date(NOW.getTime() - 1 * 24 * 60 * 60 * 1000),
  endActive: new Date(NOW.getTime() + 10 * 24 * 60 * 60 * 1000),
};
