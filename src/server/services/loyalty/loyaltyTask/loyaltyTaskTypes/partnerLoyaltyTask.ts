import { LoyaltyTask } from '../../../../../db/entity';
import { taskProgressModel } from '../../../../../db/models';
import { questProgressModel } from '../../../../../db/models/questProgressModel';
import { PartnerTask } from '../../../../types/interfaces/loyalty';
import { PartnerLoyaltyTaskBody } from '../../../../types/interfaces/loyalty/tasks';

export const isPartnerLoyaltyTask = async (investorId: number, loyaltyTask: LoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as PartnerLoyaltyTaskBody;

  const result = await isCompletedPartnerTasks(investorId, loyaltyTaskBody.partnerTask);
  return result;
};

const isCompletedPartnerTasks = async (investorId: number, partnerTask: PartnerTask) => {
  const questProgress = await questProgressModel.getByInvestorIdAndProjectIdWithRelations(
    investorId,
    partnerTask.projectId,
    [],
  );

  if (!questProgress) return 0 >= partnerTask.tasksCount;

  const countOfCompletedTasks = await taskProgressModel.getCount({
    investorId: questProgress.investorId,
    loyaltyProjectId: questProgress.loyaltyProjectId,
  });

  return countOfCompletedTasks >= partnerTask.tasksCount;
};
