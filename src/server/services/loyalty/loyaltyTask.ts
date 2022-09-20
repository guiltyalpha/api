import { getRepository } from 'typeorm';
import { encryptRefLink } from '../../services/crypto';

import { LoyaltyTask, Investor, LoyaltyProject } from '../../../db/entity';
import { LoyaltyTaskType, GetDashboardTaskBody } from '../../../shared/interfaces';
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
} from './loyaltyTaskTypes';

import { getConfig } from '../../config';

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
    case LoyaltyTaskType.FollowTwitter:
      result.status = await isFollowTwitterLoyaltyTask(wallet, loyaltyTask);
      break;
    case LoyaltyTaskType.MentionTwitter:
      result.status = await isMentionTwitterLoyaltyTask(wallet, loyaltyTask);
      break;
    case LoyaltyTaskType.ReTweetTwitter:
      result.status = await isReTweetTwitterLoyaltyTask(wallet, loyaltyTask);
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

export const getTasksBody = (loyaltyTask: GetDashboardTaskBody, investorId?: Investor['id']) => {
  let body;
  switch (loyaltyTask.type) {
    case LoyaltyTaskType.Fulfilled:
      body = {
        description: loyaltyTask.body.description,
      };
      break;
    case LoyaltyTaskType.ReferralLink:
      body = {
        redirectLink:
          `${config.APP_HOST}reflink/` +
          encryptRefLink(`${loyaltyTask.id}:${investorId}:${Math.floor(Math.random() * 1000)}`),
      };
      break;
    default:
      body = loyaltyTask.body;
  }
  return body;
};
