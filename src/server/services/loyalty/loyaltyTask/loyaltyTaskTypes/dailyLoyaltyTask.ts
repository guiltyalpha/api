import { LoyaltyTask, TaskProgress } from '../../../../../db/entity';
import { taskProgressModel } from '../../../../../db/models';
import { DailyTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';
import { DailyTaskProgressBody } from '../../../../../db/types/interfaces/taskProgress/dailyTask.types';

export const isDailyLoyaltyTask = async (loyaltyTask: LoyaltyTask, requestBody: DailyTaskProgressBody, investorId) => {
  const subTask = (loyaltyTask.body as DailyTaskBody).subTasks.find((subTask) => subTask.id === requestBody.id);
  if (subTask?.regex) {
    await taskProgressModel.updateOrCreateDailyTaskProgress(investorId, loyaltyTask, requestBody);
    (await taskProgressModel.getByInvestorAndTaskId(investorId, loyaltyTask.id)) as TaskProgress;

    return {
      status: new RegExp(subTask.regex).test(requestBody.answer),
    };
  }

  return {
    status: false,
  };
};
