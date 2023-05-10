import { LoyaltyTask } from '../../../../../db/entity';
import { DailyTaskBody } from '../../../../types/interfaces/loyalty/tasks';
import { DailyTaskProgressBody } from '../../../../../db/types/interfaces/taskProgress/dailyTask.types';

export const isDailyLoyaltyTask = (loyaltyTask: LoyaltyTask, requestBody: DailyTaskProgressBody) => {
  const subTask = (loyaltyTask.body as DailyTaskBody).subTasks.find((subTask) => subTask.id === requestBody.id);
  if (subTask!.type === 'TikTok') return /tiktok\.com/.test(requestBody.answer);
  if (subTask!.type === 'Instagram') return /instagram\.com/.test(requestBody.answer);
  if (subTask!.type === 'Youtube') return /youtube\.com/.test(requestBody.answer);
  return false;
};
