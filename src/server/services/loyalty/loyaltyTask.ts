import { getRepository } from 'typeorm';

import { encryptRefLink } from '../../services/crypto';
import { LoyaltyTask, LoyaltyProject, LoyaltyProjectProgress, Investor } from '../../../db/entity';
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
import { updateLoyaltyProjectProgress } from './loyaltyProjectProgress';

const config = getConfig();

export const completeLoyaltyTask = async (wallet: string, loyaltyTaskId: number, body: any) => {
  const investor = await getRepository(Investor).findOneOrFail({ where: { wallet } });
  const result = {
    status: false,
    body: {},
  };
  const loyaltyTask = await getLoyaltyTask(loyaltyTaskId);
  if (!loyaltyTask) return result;

  const taskActive = await isTaskActive(loyaltyTask);
  if (!taskActive) return result;

  result.status = await isTaskCompleted(wallet, loyaltyTask, body);

  if (result.status) {
    result.body = await updateLoyaltyProjectProgress(investor, loyaltyTask, body);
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
  let status = false;
  switch (loyaltyTask.type) {
    case LoyaltyTaskType.Fulfilled:
      status = await isFulfilledLoyaltyTask(loyaltyTask, body);
      break;
    case LoyaltyTaskType.VisitLink:
      status = true;
      break;
    case LoyaltyTaskType.ReferralLink:
      status = true;
      break;
    case LoyaltyTaskType.Suggestion:
      await isSuggestionLoyaltyTask(body);
      status = true;
      break;
    case LoyaltyTaskType.Email:
      status = await isEmailLoyaltyTask(body);
      break;
    case LoyaltyTaskType.FollowTwitter:
      status = await isFollowTwitterLoyaltyTask(wallet, loyaltyTask);
      break;
    case LoyaltyTaskType.MentionTwitter:
      status = await isMentionTwitterLoyaltyTask(wallet, loyaltyTask);
      break;
    case LoyaltyTaskType.ReTweetTwitter:
      status = await isReTweetTwitterLoyaltyTask(wallet, loyaltyTask);
      break;
    case LoyaltyTaskType.ReTweetQuoteTwitter:
      status = await isReTweetQuoteTwitterLoyaltyTask(wallet, loyaltyTask);
      break;
    case LoyaltyTaskType.TweetTwitter:
      status = await isTweetTwitterLoyaltyTask(wallet, loyaltyTask);
      break;
    case LoyaltyTaskType.JoinDiscord:
      status = await isJoinDiscordLoyaltyTask(wallet, loyaltyTask);
      break;
    case LoyaltyTaskType.RoleDiscord:
      status = await isRoleDiscordLoyaltyTask(wallet, loyaltyTask);
      break;
  }
  return status;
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
