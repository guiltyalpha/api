import crypto from 'crypto';

import { PartnerLoyaltyTaskBody } from './../../../shared/interfaces/loyalty';
import { getRepository } from 'typeorm';

import { encryptRefLink } from '../../services/crypto';
import { LoyaltyTask, LoyaltyProject, LoyaltyProjectProgress, Investor } from '../../../db/entity';
import {
  LoyaltyTaskType,
  CompletedLoyaltyTask,
  LoyaltyTaskBody,
  MentionTwitterLoyaltyTaskBody,
  ReTweetQuoteTwitterLoyaltyTaskBody,
} from '../../../shared/interfaces/loyalty';
import {
  isFollowTwitterLoyaltyTask,
  isFulfilledLoyaltyTask,
  isMentionTwitterLoyaltyTask,
  isReTweetTwitterLoyaltyTask,
  isTweetTwitterLoyaltyTask,
  isSuggestionLoyaltyTask,
  isJoinDiscordLoyaltyTask,
  isRoleDiscordLoyaltyTask,
  isEmailLoyaltyTask,
  isReTweetQuoteTwitterLoyaltyTask,
  isPartnerLoyaltyTask,
  isJoinTelegramLoyaltyTask,
} from './loyaltyTaskTypes';

import { getConfig } from '../../config';
import { decryptData } from '../../../shared/crypto';
import { updateLoyaltyProjectProgress } from './loyaltyProjectProgress';
import { calculateTaskAdditionalPoints } from './additionalProgram/updateProgress';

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
    const completedTaskData = await updateLoyaltyProjectProgress(investor, loyaltyTask, body);
    result.body = loyaltyTaskBodyMapper(loyaltyTask, completedTaskData, investor.id);
  }
  return result;
};

const getLoyaltyTask = async (loyaltyTaskId: number) => {
  const loyaltyTask = await getRepository(LoyaltyTask).findOne({
    where: {
      id: loyaltyTaskId,
    },
    relations: ['loyaltyProject'],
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
    case LoyaltyTaskType.Medium:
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
    case LoyaltyTaskType.CheckSpaceTwitter:
      status = true;
      break;
    case LoyaltyTaskType.JoinDiscord:
      status = await isJoinDiscordLoyaltyTask(wallet, loyaltyTask);
      break;
    case LoyaltyTaskType.RoleDiscord:
      status = await isRoleDiscordLoyaltyTask(wallet, loyaltyTask);
      break;
    case LoyaltyTaskType.Partner:
      status = await isPartnerLoyaltyTask(wallet, loyaltyTask);
      break;
    case LoyaltyTaskType.JoinTelegram:
      status = await isJoinTelegramLoyaltyTask(wallet, loyaltyTask);
      break;
  }
  return status;
};

export const getTasksBody = (
  loyaltyTask: LoyaltyTask,
  investorId?: number,
  loyaltyProjectProgress?: LoyaltyProjectProgress,
) => {
  const completedTaskData = loyaltyProjectProgress?.completedLoyaltyTasks.find(
    (clt) => clt.loyaltyTaskId === loyaltyTask.id,
  );
  return loyaltyTaskBodyMapper(loyaltyTask, completedTaskData, investorId);
};

export const getActiveLoyaltyTask = (loyaltyTasks?: LoyaltyTask[]) => {
  const NOW_IN_MILLISECONDS = new Date().getTime();
  return (
    loyaltyTasks?.filter((aTask) => {
      if (!aTask.startAt) return true;

      if (aTask.startAt.getTime() > NOW_IN_MILLISECONDS) return false;
      return true;
    }) || []
  );
};

const loyaltyTaskBodyMapper = (
  loyaltyTask: LoyaltyTask,
  completedTaskData: CompletedLoyaltyTask | undefined,
  investorId?: number,
) => {
  switch (loyaltyTask.type) {
    case LoyaltyTaskType.Fulfilled:
      return fulfilledTaskBody(loyaltyTask.body, completedTaskData);
    case LoyaltyTaskType.Suggestion:
      return suggestionTaskBody(loyaltyTask.body, completedTaskData);
    case LoyaltyTaskType.Email:
      return emailTaskBody(loyaltyTask.body, completedTaskData);
    case LoyaltyTaskType.ReferralLink:
      return referralLinkTaskBody(loyaltyTask, investorId, completedTaskData);
    case LoyaltyTaskType.MentionTwitter:
      return mentionTwitterTaskBody(loyaltyTask, completedTaskData);
    case LoyaltyTaskType.ReTweetQuoteTwitter:
      return reTweetQuoteTwitterTaskBody(loyaltyTask, completedTaskData);
    case LoyaltyTaskType.Partner:
      return partnerTaskBody(loyaltyTask, completedTaskData);
    default:
      return defaultTaskBody(loyaltyTask.body, completedTaskData);
  }
};

const fulfilledTaskBody = (body: LoyaltyTaskBody, completedTaskData?: CompletedLoyaltyTask) => {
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

const suggestionTaskBody = (body: LoyaltyTaskBody, completedTaskData?: CompletedLoyaltyTask) => {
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

const emailTaskBody = (body: LoyaltyTaskBody, completedTaskData?: CompletedLoyaltyTask) => {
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

const referralLinkTaskBody = (
  loyaltyTask: LoyaltyTask,
  investorId?: number,
  completedTaskData?: CompletedLoyaltyTask,
) => {
  if (completedTaskData)
    return {
      description: loyaltyTask.body.description,
      completedAt: completedTaskData.completedAt,
      redirectLink: completedTaskData.body?.redirectLink,
    };
console.log(parseInt(crypto.randomBytes(4).toString("hex"), 16) )
  return {
    description: loyaltyTask.body.description,
    redirectLink:
      `${config.APP_HOST}reflink/` +
      encryptRefLink(`${loyaltyTask.id}:${investorId}:${parseInt(crypto.randomBytes(4).toString("hex"), 16)}`),
  };
};

const mentionTwitterTaskBody = (loyaltyTask: LoyaltyTask, completedTaskData?: CompletedLoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as MentionTwitterLoyaltyTaskBody;
  if (completedTaskData)
    return {
      description: loyaltyTaskBody.description,
      completedAt: completedTaskData.completedAt,
      mentionUserName: loyaltyTaskBody.mentionUserName,
      additionalProgram: !!loyaltyTaskBody.additionalProgram
        ? {
            ...completedTaskData.body.additionalProgram,
            totalEarned: calculateTaskAdditionalPoints(
              loyaltyTask.points,
              loyaltyTaskBody.additionalProgram,
              completedTaskData.body.additionalProgram,
            ),
            individualDuration: !!loyaltyTaskBody.additionalProgram.individualDuration,
          }
        : false,
    };
  return {
    description: loyaltyTaskBody.description,
    additionalProgram: !!loyaltyTaskBody.additionalProgram,
    mentionUserName: loyaltyTaskBody.mentionUserName,
  };
};
const reTweetQuoteTwitterTaskBody = (loyaltyTask: LoyaltyTask, completedTaskData?: CompletedLoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as ReTweetQuoteTwitterLoyaltyTaskBody;
  if (completedTaskData)
    return {
      tweetId: loyaltyTaskBody.tweetId,
      description: loyaltyTask.body.description,
      completedAt: completedTaskData.completedAt,
      additionalProgram: !!loyaltyTaskBody.additionalProgram
        ? {
            ...completedTaskData.body.additionalProgram,
            totalEarned: calculateTaskAdditionalPoints(
              loyaltyTask.points,
              loyaltyTaskBody.additionalProgram,
              completedTaskData.body.additionalProgram,
            ),
            individualDuration: !!loyaltyTaskBody.additionalProgram.individualDuration,
          }
        : false,
    };
  return {
    tweetId: loyaltyTaskBody.tweetId,
    description: loyaltyTask.body.description,
    additionalProgram: !!loyaltyTaskBody.additionalProgram,
  };
};

const partnerTaskBody = (loyaltyTask: LoyaltyTask, completedTaskData?: CompletedLoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as PartnerLoyaltyTaskBody;
  if (completedTaskData)
    return {
      description: loyaltyTaskBody.description,
      completedAt: completedTaskData.completedAt,
    };
  return {
    description: loyaltyTaskBody.description,
    partnerProjectLink: loyaltyTaskBody.partnerTask.projectLink,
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
