import { getRepository } from 'typeorm';

import { LoyaltyProjectProgress, LoyaltyTask } from '../../../../../db/entity';
import { PartnerTask } from '../../../../../shared/types/interfaces/loyalty';
import { PartnerLoyaltyTaskBody } from '../../../../../shared/types/interfaces/loyalty/tasks';

export const isPartnerLoyaltyTask = async (investorId: number, loyaltyTask: LoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as PartnerLoyaltyTaskBody;

  const result = await isCompletedPartnerTasks(investorId, loyaltyTaskBody.partnerTask);
  return result;
};

const isCompletedPartnerTasks = async (investorId: number, partnerTask: PartnerTask) => {
  const loyaltyProgress = await getRepository(LoyaltyProjectProgress).findOne({
    where: {
      loyaltyProjectId: partnerTask.projectId,
      investorId,
    },
  });

  return (loyaltyProgress?.completedLoyaltyTasks.length || 0) >= partnerTask.tasksCount;
};
