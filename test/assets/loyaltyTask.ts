import { QuestTask } from '../../src/db/entity';
import { QuestTaskType } from '../../src/shared/types/interfaces/loyalty';

export enum AssetLoyaltyTaskStatus {
  Active,
  ActiveWithDates,
  Expired,
  Done,
  InFuture,
}

export const createAssetLoyaltyTask = (
  taskType: QuestTaskType,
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
  taskType: QuestTaskType,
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
  loyaltyTask: QuestTask,
): { completedAt: Date; loyaltyTaskId: number; body?: any } => {
  const base = {
    completedAt: assetTaskDates.completed,
    loyaltyTaskId: loyaltyTask.id,
  };
  switch (loyaltyTask.type) {
    case QuestTaskType.OpenQuiz:
      return {
        ...base,
        body: {
          answer: 'correctAnswer1',
        },
      };
    case QuestTaskType.ReferralLink:
      return {
        ...base,
        body: {
          redirectLink: 'https://google.com',
          description: 'Test description ReferralLink Loyalty Task',
        },
      };
    case QuestTaskType.OpenAnswerTask:
      return {
        ...base,
        body: {
          email: '9ac783a8037b7aa2dec08bb9f53189a3:5624ff84878d69434363d1fc380e',
          description: 'Test description ReferralLink Loyalty Task',
        },
      };
    case QuestTaskType.Email:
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

const getUniqueTaskInfo = (type: QuestTaskType, withBody?: boolean) => {
  let body: any;
  switch (type) {
    case QuestTaskType.OpenQuiz:
      body = {
        description: 'Test description Fulfilled Loyalty Task',
        answers: ['correctAnswer1'],
      };
      break;
    case QuestTaskType.VisitLink:
      body = {
        link: 'https://google.com',
        description: 'Test description VisitLink Loyalty Task',
      };
      break;
    case QuestTaskType.ReferralLink:
      body = {
        redirectLink: 'https://google.com',
        description: 'Test description ReferralLink Loyalty Task',
      };
      break;
    case QuestTaskType.FollowTwitter:
      body = {
        username: 'testTwitterUsername',
        userId: '123412341234',
        description: 'Test description FollowTwitter Loyalty Task',
      };
      break;
    case QuestTaskType.MentionTwitter:
      body = {
        mentionUserName: 'testMentionUserName',
        mentionUserId: '123412341234',
        description: 'Test description MentionTwitter Loyalty Task',
        additionalProgram: null,
      };
      break;
    case QuestTaskType.ReTweetTwitter:
      body = {
        tweetId: '123542324232',
        description: 'Test description ReTweetTwitter Loyalty Task',
      };
      break;
    case QuestTaskType.OpenAnswerTask:
      body = {
        description: 'Test description Suggestion Loyalty Task',
      };
      break;
    case QuestTaskType.Email:
      body = {
        description: 'Test description Email Loyalty Task',
      };
      break;
    case QuestTaskType.JoinDiscord:
      body = {
        serverId: '123123123123',
        inviteLink: 'https://somelink.com',
        description: 'Test description Email Loyalty Task',
      };
      break;
    case QuestTaskType.RoleDiscord:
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
