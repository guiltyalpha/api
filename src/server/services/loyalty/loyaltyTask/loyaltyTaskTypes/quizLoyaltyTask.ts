import { LoyaltyTask } from '../../../../../db/entity';
import { taskProgressModel } from '../../../../../db/models';

export const isQuizLoyaltyTask = async (investorId: number, loyaltyTask: LoyaltyTask, requestBody) => {
  const { taskProgress, completed } = await taskProgressModel.updateOrCreateQuizTaskProgress(
    investorId,
    loyaltyTask,
    requestBody,
  );

  if (!taskProgress) {
    return { status: true };
  }

  return {
    status: !taskProgress.completedAt,
  };
};
