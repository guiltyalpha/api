import { getRepository } from 'typeorm';

import { LoyaltyTask } from '../../../db/entity';
import { LoyaltyTaskType } from '../../../shared/interfaces';
import { isFollowTwitterLoyaltyTask, isFullfiledLoyaltyTask } from './loyaltyTaskTypes';
import { updateLoyaltyProjectProgess } from './LoyaltyProjectProgress';

export const completeLoyaltyTask = async (wallet: string, loyaltyTaskId: number, body: any) => {
  const loyaltyTask = await getLoyaltyTask(loyaltyTaskId);

  const result = await isTaskCompleted(wallet, loyaltyTask, body);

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

const isTaskCompleted = (wallet: string, loyaltyTask: LoyaltyTask, body: any) => {
  let result;
  switch (loyaltyTask.type) {
    case LoyaltyTaskType.Fullfiled:
      result = isFullfiledLoyaltyTask(wallet, loyaltyTask, body);
      break;
    case LoyaltyTaskType.VisitLink:
      result = true;
      break;
    case LoyaltyTaskType.FollowTwitter:
      result = isFollowTwitterLoyaltyTask(wallet, loyaltyTask, body);
      break;
    default:
      throw new Error(`complete function for this type: ${loyaltyTask.type} is not implemented`);
  }

  if (result) {
    updateLoyaltyProjectProgess(wallet, loyaltyTask);
  }
  return result;
};

const loyaltyTasksList = (loyaltyTasks: LoyaltyTask,) => {
  let result;
  switch (loyaltyTask.type) {
    case LoyaltyTaskType.Fullfiled:
      result = isFullfiledLoyaltyTask(wallet, loyaltyTask, body);
      break;
    case LoyaltyTaskType.VisitLink:
      result = true;
      break;
    case LoyaltyTaskType.FollowTwitter:
      result = isFollowTwitterLoyaltyTask(wallet, loyaltyTask, body);
      break;
    default:
      throw new Error(`complete function for this type: ${loyaltyTask.type} is not implemented`);
  }

  if (result) {
    updateLoyaltyProjectProgess(wallet, loyaltyTask);
  }
  return result;
};