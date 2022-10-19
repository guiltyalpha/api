import { getRepository } from 'typeorm';
import { encryptRefLink } from '../../services/crypto';

import { LoyaltyTask, LoyaltyProject, LoyaltyProjectProgress } from '../../../db/entity';
import { LoyaltyTaskType, GetDashboardTaskBody, CompletedLoyaltyTask } from '../../../shared/interfaces/loyalty';
import {
  isFollowTwitterLoyaltyTask,
  isFulfilledLoyaltyTask,
  isMentionTwitterLoyaltyTask,
  isReTweetTwitterLoyaltyTask,
  isTweetTwitterLoyaltyTask,
  isSuggestionLoyaltyTask,
  isReferralLinkLoyaltyTask,
  isJoinDiscordLoyaltyTask,
  isRoleDiscordLoyaltyTask,
  isEmailLoyaltyTask,
  isReTweetQuoteTwitterLoyaltyTask,
} from './loyaltyTaskTypes';

import { getConfig } from '../../config';
import { decryptData } from '../../../shared/crypto';

const config = getConfig();

export const completeLoyaltyTask = async (wallet: string, loyaltyTaskId: number, body: any) => {
  let result;
  const loyaltyTask = await getLoyaltyTask(loyaltyTaskId);

  if (!loyaltyTask) return result;
  const taskActive = await isTaskActive(loyaltyTask);
  if (taskActive) {
    result = await isTaskCompleted(wallet, loyaltyTask, body);
  }
  return result;
};

const getLoyaltyTask = async (loyaltyTaskId: number) => {
  const loyaltyTask = await getRepository(LoyaltyTask).findOne({
    where: {
      id: loyaltyTaskId,
    },
  });

  if (!loyaltyTask) throw new Error(`loyaltyTask doesn't exist`);

  return loyaltyTask;
};

const isTaskActive = async (loyaltyTask: LoyaltyTask) => {
  const dateNow = new Date();

  const loyaltyProject = await getRepository(LoyaltyProject).findOneOrFail({
    where: { id: loyaltyTask.loyaltyProjectId },
  });
  const isProjectActive = new Date(loyaltyProject.startAt) < dateNow && dateNow < new Date(loyaltyProject.endAt);

  if (!isProjectActive) return false;

  loyaltyTask.startAt = loyaltyTask.startAt || loyaltyProject.startAt;
  loyaltyTask.endAt = loyaltyTask.endAt || loyaltyProject.endAt;

  return new Date(loyaltyTask.startAt) < dateNow && dateNow < new Date(loyaltyTask.endAt);
};

const isTaskCompleted = async (wallet: string, loyaltyTask: LoyaltyTask, body?: any) => {
  let result = {
    status: false,
    body: {},
  };
  switch (loyaltyTask.type) {
    case LoyaltyTaskType.Fulfilled:
      result.status = await isFulfilledLoyaltyTask(wallet, loyaltyTask, body);
      break;
    case LoyaltyTaskType.VisitLink:
      result.status = true;
      break;
    case LoyaltyTaskType.ReferralLink:
      result = await isReferralLinkLoyaltyTask(loyaltyTask);
      break;
    case LoyaltyTaskType.Suggestion:
      await isSuggestionLoyaltyTask(body);
      result.status = true;
      break;
    case LoyaltyTaskType.Email:
      result.status = await isEmailLoyaltyTask(body);
      break;
    case LoyaltyTaskType.FollowTwitter:
      result.status = await isFollowTwitterLoyaltyTask(wallet, loyaltyTask);
      break;
    case LoyaltyTaskType.MentionTwitter:
      result.status = await isMentionTwitterLoyaltyTask(wallet, loyaltyTask);
      break;
    case LoyaltyTaskType.ReTweetTwitter:
      result.status = await isReTweetTwitterLoyaltyTask(wallet, loyaltyTask);
      break;
    case LoyaltyTaskType.ReTweetQuoteTwitter:
      result.status = await isReTweetQuoteTwitterLoyaltyTask(wallet, loyaltyTask);
      break;
    case LoyaltyTaskType.TweetTwitter:
      result.status = await isTweetTwitterLoyaltyTask(wallet, loyaltyTask);
      break;
    case LoyaltyTaskType.JoinDiscord:
      result.status = await isJoinDiscordLoyaltyTask(wallet, loyaltyTask);
      break;
    case LoyaltyTaskType.RoleDiscord:
      result.status = await isRoleDiscordLoyaltyTask(wallet, loyaltyTask);
      break;
    default:
      throw new Error(`complete function for this type: ${loyaltyTask.type} is not implemented`);
  }
  return result;
};

export const getTasksBody = (
  loyaltyTask: GetDashboardTaskBody,
  investorId?: number,
  loyaltyProjectProgress?: LoyaltyProjectProgress,
) => {
  let body;
  const completedTaskData = loyaltyProjectProgress?.completedLoyaltyTasks.find(
    (clt) => clt.loyaltyTaskId === loyaltyTask.id,
  );

  switch (loyaltyTask.type) {
    case LoyaltyTaskType.Fulfilled:
      body = fulfilledTaskBody(loyaltyTask.body, completedTaskData);
      break;
    case LoyaltyTaskType.Suggestion:
      body = suggestionTaskBody(loyaltyTask.body, completedTaskData);
      break;
    case LoyaltyTaskType.Email:
      body = emailTaskBody(loyaltyTask.body, completedTaskData);
      break;
    case LoyaltyTaskType.ReferralLink:
      body = referralLinkTaskBody(loyaltyTask, investorId, completedTaskData);
      break;
    default:
      body = defaultTaskBody(loyaltyTask.body, completedTaskData);
  }
  return body;
};

export const getActiveLoyaltyTask = (loyaltyTasks: LoyaltyTask[]) => {
  const NOW_IN_MILLISECONDS = new Date().getTime();
  return loyaltyTasks.filter((aTask) => {
    if (!aTask.startAt) return true;

    if (aTask.startAt.getTime() > NOW_IN_MILLISECONDS) return false;
    return true;
  });
};

const fulfilledTaskBody = (body, completedTaskData?: CompletedLoyaltyTask) => {
  if (completedTaskData)
    return {
      description: body.description,
      answer: completedTaskData.body.answer,
      completedAt: completedTaskData.completedAt,
    };

  return {
    description: body.description,
  };
};

const suggestionTaskBody = (body, completedTaskData?: CompletedLoyaltyTask) => {
  if (completedTaskData)
    return {
      description: body.description,
      suggestionDescription: completedTaskData.body.description,
      email: decryptData(completedTaskData.body.email),
      completedAt: completedTaskData.completedAt,
    };

  return {
    description: body.description,
  };
};

const emailTaskBody = (body, completedTaskData?: CompletedLoyaltyTask) => {
  if (completedTaskData)
    return {
      description: body.description,
      email: decryptData(completedTaskData.body.email),
      completedAt: completedTaskData.completedAt,
    };

  return {
    description: body.description,
  };
};

const referralLinkTaskBody = (loyaltyTask, investorId?: number, completedTaskData?: CompletedLoyaltyTask) => {
  if (completedTaskData)
    return {
      description: loyaltyTask.body.description,
      completedAt: completedTaskData.completedAt,
      redirectLink: completedTaskData.body?.redirectLink,
    };

  return {
    description: loyaltyTask.body.description,
    redirectLink:
      `${config.APP_HOST}reflink/` +
      encryptRefLink(`${loyaltyTask.id}:${investorId}:${Math.floor(Math.random() * 1000)}`),
  };
};

const defaultTaskBody = (body, completedTaskData?: CompletedLoyaltyTask) => {
  if (completedTaskData)
    return {
      ...body,
      completedAt: completedTaskData.completedAt,
    };
  return body;
};
