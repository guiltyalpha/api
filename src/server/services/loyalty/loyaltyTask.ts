import { getRepository } from 'typeorm';

import { LoyaltyTask } from '../../../db/entity';
import { LoyaltyTaskType } from '../../../shared/interfaces';
import {
  isFollowTwitterLoyaltyTask,
  isFullfiledLoyaltyTask,
  isMentionTwitterLoyaltyTask,
  isReTweetTwitterLoyaltyTask,
  isTweetTwitterLoyaltyTask,
} from './loyaltyTaskTypes';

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
  switch (loyaltyTask.type) {
    case LoyaltyTaskType.Fullfiled:
      return isFullfiledLoyaltyTask(wallet, loyaltyTask, body);

    case LoyaltyTaskType.FollowTwitter:
      return isFollowTwitterLoyaltyTask(wallet, loyaltyTask);

    case LoyaltyTaskType.MentionTwitter:
      return isMentionTwitterLoyaltyTask(wallet, loyaltyTask);

    case LoyaltyTaskType.ReTweetTwitter:
      return isReTweetTwitterLoyaltyTask(wallet, loyaltyTask);

    case LoyaltyTaskType.TweetTwitter:
      return isTweetTwitterLoyaltyTask(wallet, loyaltyTask);

    default:
      throw new Error(`complete function for this type: ${loyaltyTask.type} is not implemented`);
  }
};
