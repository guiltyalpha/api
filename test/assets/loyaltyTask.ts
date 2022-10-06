import { LoyaltyTaskType } from '../../src/shared/interfaces';

export enum AssetLoyaltyTaskStatus {
  Active,
  ActiveWithDates,
  Expired,
  Done,
}

export const createAssetLoyaltyTask = (
  taskType: LoyaltyTaskType,
  taskStatus: AssetLoyaltyTaskStatus,
  loyaltyProjectId?: number,
) => {
  const baseInfo = {
    title: `testTask-${taskType}`,
    points: 150,
  };

  return loyaltyProjectId
    ? {
        loyaltyProjectId,
        ...baseInfo,
        ...getTaskDates(taskStatus),
        ...getUniqueTaskInfo(taskType, true),
      }
    : {
        ...baseInfo,
        ...getTaskDates(taskStatus),
        ...getUniqueTaskInfo(taskType),
      };
};

export const updateAssetLoyaltyTask = (
  taskType: LoyaltyTaskType,
  taskStatus: AssetLoyaltyTaskStatus,
  loyaltyProjectId?: number,
) => {
  const baseInfo = {
    title: `update-testTask-${taskType}`,
    points: 100,
  };

  return {
    ...createAssetLoyaltyTask(taskType, taskStatus, loyaltyProjectId),
    ...baseInfo,
  };
};

const getUniqueTaskInfo = (type: LoyaltyTaskType, withBody?: boolean) => {
  let body: any;
  switch (type) {
    case LoyaltyTaskType.Fulfilled:
      body = {
        description: 'Test description Fulfilled Loyalty Task',
        answers: ['correctAnswer1'],
      };
      break;
    case LoyaltyTaskType.Email:
      body = {
        description: 'Test description Email Loyalty Task',
      };
      break;
  }
  return withBody ? { type, body } : { type, ...body };
};

const getTaskDates = (taskStatus: AssetLoyaltyTaskStatus) => {
  switch (taskStatus) {
    case AssetLoyaltyTaskStatus.ActiveWithDates:
      return {
        startAt: assetTaskDates.start,
        endAt: assetTaskDates.endActive,
      };
    case AssetLoyaltyTaskStatus.Expired:
      return {
        startAt: assetTaskDates.start,
        endAt: assetTaskDates.endExpired,
      };
    // ACTIVE
    default:
      return {
        startAt: null,
        endAt: null,
      };
  }
};

const NOW = new Date();

const assetTaskDates = {
  start: new Date(NOW.getTime() - 10 * 24 * 60 * 60 * 1000),
  endExpired: new Date(NOW.getTime() - 1 * 1 * 60 * 60 * 1000),
  endActive: new Date(NOW.getTime() + 10 * 24 * 60 * 60 * 1000),
};
