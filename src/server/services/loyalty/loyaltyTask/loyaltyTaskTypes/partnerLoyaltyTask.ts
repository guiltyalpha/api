import { getRepository } from 'typeorm';

import { LoyaltyProjectProgress, LoyaltyTask } from '../../../../../db/entity';
import { PartnerTask } from '../../../../../shared/interfaces/loyalty';
import { PartnerLoyaltyTaskBody } from '../../../../../shared/interfaces/loyalty/tasks';

export const isPartnerLoyaltyTask = async (wallet: string, loyaltyTask: LoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as PartnerLoyaltyTaskBody;

  const result = await isCompletedPartnerTasks(wallet, loyaltyTaskBody.partnerTask);
  return result;
};

const isCompletedPartnerTasks = async (wallet: string, partnerTask: PartnerTask) => {
  const loyaltyProgress = await getRepository(LoyaltyProjectProgress).findOne({
    where: {
      loyaltyProjectId: partnerTask.projectId,
      investor: {
        wallet,
      },
    },
    relations: ['investor'],
  });

  return (loyaltyProgress?.completedLoyaltyTasks.length || 0) >= partnerTask.tasksCount;
};
