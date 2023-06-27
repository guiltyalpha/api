import { LoyaltyTask } from '../../../../../db/entity';
import { taskProgressModel } from '../../../../../db/models';

export const isFulfilledLoyaltyTask = async (investorId: number, loyaltyTask: LoyaltyTask) => {
  const taskProgress = await taskProgressModel.getByInvestorAndTaskId(investorId, loyaltyTask.id);
  if (!taskProgress) return true;

  return !taskProgress.completedAt;
};
