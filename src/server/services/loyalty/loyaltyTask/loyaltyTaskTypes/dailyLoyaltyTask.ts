import { LoyaltyTask } from '../../../../../db/entity';
import { DailyTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';
import { DailyTaskProgressBody } from '../../../../../db/types/interfaces/taskProgress/dailyTask.types';

export const isDailyLoyaltyTask = (loyaltyTask: LoyaltyTask, requestBody: DailyTaskProgressBody) => {
  const subTask = (loyaltyTask.body as DailyTaskBody).subTasks.find((subTask) => subTask.id === requestBody.id);
  if (subTask?.regex) {
    return new RegExp(subTask.regex).test(requestBody.answer);
  }

  return true;
};
