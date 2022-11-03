import { LoyaltyProjectProgress } from './../../../../db/entity/LoyaltyProjectProgress';
import { getRepository } from 'typeorm';
import { LoyaltyTask } from '../../../../db/entity';
import { PartnerLoyaltyTaskBody, PartnerTask } from '../../../../shared/interfaces/loyalty';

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
