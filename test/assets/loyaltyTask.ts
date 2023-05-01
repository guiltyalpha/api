import { LoyaltyTask } from '../../src/db/entity';
import { LoyaltyTaskType } from '../../src/shared/types/interfaces/loyalty';

export enum AssetLoyaltyTaskStatus {
  Active,
  ActiveWithDates,
  Expired,
  Done,
  InFuture,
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

export const doneAssetLoyaltyTask = (
  loyaltyTask: LoyaltyTask,
): { completedAt: Date; loyaltyTaskId: number; body?: any } => {
  const base = {
    completedAt: assetTaskDates.completed,
    loyaltyTaskId: loyaltyTask.id,
  };
  switch (loyaltyTask.type) {
    case LoyaltyTaskType.Fulfilled:
      return {
        ...base,
        body: {
          answer: 'correctAnswer1',
        },
      };
    case LoyaltyTaskType.Token:
      return {
        ...base,
        body: {
          address: '0x6b175474e89094c44da98b954eedeac495271d0f',
          chainId: '0x1',
          description: 'blah blah blah',
          minTokenAmount: 1000.1,
        },
      };
    case LoyaltyTaskType.ReferralLink:
      return {
        ...base,
        body: {
          redirectLink: 'https://google.com',
          description: 'Test description ReferralLink Loyalty Task',
        },
      };
    case LoyaltyTaskType.Suggestion:
      return {
        ...base,
        body: {
          email: '9ac783a8037b7aa2dec08bb9f53189a3:5624ff84878d69434363d1fc380e',
          description: 'Test description ReferralLink Loyalty Task',
        },
      };
    case LoyaltyTaskType.Email:
      return {
        ...base,
        body: {
          email: '9ac783a8037b7aa2dec08bb9f53189a3:5624ff84878d69434363d1fc380e',
        },
      };

    default:
      return base;
  }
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
    case LoyaltyTaskType.VisitLink:
      body = {
        link: 'https://google.com',
        description: 'Test description VisitLink Loyalty Task',
      };
      break;
    case LoyaltyTaskType.ReferralLink:
      body = {
        redirectLink: 'https://google.com',
        description: 'Test description ReferralLink Loyalty Task',
      };
      break;
    case LoyaltyTaskType.Token:
      body = {
        address: '0x6b175474e89094c44da98b954eedeac495271d0f',
        chainId: '0x1',
        description: 'blah blah blah',
        minTokenAmount: 1000.1,
      };
      break;
    case LoyaltyTaskType.FollowTwitter:
      body = {
        username: 'testTwitterUsername',
        userId: '123412341234',
        description: 'Test description FollowTwitter Loyalty Task',
      };
      break;
    case LoyaltyTaskType.MentionTwitter:
      body = {
        mentionUserName: 'testMentionUserName',
        mentionUserId: '123412341234',
        description: 'Test description MentionTwitter Loyalty Task',
        additionalProgram: null,
      };
      break;
    case LoyaltyTaskType.TweetTwitter:
      body = {
        tweetText: 'tweet text random',
        description: 'Test description TweetTwitter Loyalty Task',
      };
      break;
    case LoyaltyTaskType.ReTweetTwitter:
      body = {
        tweetId: '123542324232',
        description: 'Test description ReTweetTwitter Loyalty Task',
      };
      break;
    case LoyaltyTaskType.Suggestion:
      body = {
        description: 'Test description Suggestion Loyalty Task',
      };
      break;
    case LoyaltyTaskType.Email:
      body = {
        description: 'Test description Email Loyalty Task',
      };
      break;
    case LoyaltyTaskType.JoinDiscord:
      body = {
        serverId: '123123123123',
        inviteLink: 'https://somelink.com',
        description: 'Test description Email Loyalty Task',
      };
      break;
    case LoyaltyTaskType.RoleDiscord:
      body = {
        serverId: '123123123123',
        roleId: '123123123123',
        roleName: '80LVL',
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
    case AssetLoyaltyTaskStatus.InFuture:
      return {
        startAt: assetTaskDates.startInFuture,
        endAt: assetTaskDates.endActive,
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
  startInFuture: new Date(NOW.getTime() + 5 * 24 * 60 * 60 * 1000),
  endExpired: new Date(NOW.getTime() - 1 * 1 * 60 * 60 * 1000),
  endActive: new Date(NOW.getTime() + 10 * 24 * 60 * 60 * 1000),
  completed: new Date(NOW.getTime() - 1 * 12 * 60 * 60 * 1000),
};
