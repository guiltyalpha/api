import { getRepository } from 'typeorm';

import { LoyaltyTask } from '../../../db/entity';
import { LoyaltyTaskType } from '../../../shared/interfaces';
import { isFullfiledLoyaltyTask } from './loyaltyTaskTypes';

export const completeLoyaltyTask = async (loyaltyTaskId: number, body: any) => {
  const loyaltyTask = await getLoyaltyTask(loyaltyTaskId);

  const result = await isTaskCompleted(loyaltyTask, body);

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

const isTaskCompleted = (loyaltyTask: LoyaltyTask, body: any) => {
  switch (loyaltyTask.type) {
    case LoyaltyTaskType.Fullfiled:
      return isFullfiledLoyaltyTask(loyaltyTask, body);

    default:
      throw new Error(`complete function for this type: ${loyaltyTask.type} is not implemented`);
  }
};
