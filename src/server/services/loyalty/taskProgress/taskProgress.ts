import { Investor, LoyaltyTask } from '../../../../db/entity';
import { taskProgressModel, questProgressModel } from '../../../../db/models';
import { getQuestProgress } from '../questProgress';
import { isTaskAlreadyInDone } from '../questProgress/isTaskAlreadyInDone';
import { LoyaltyTaskType } from '../../../types/interfaces/loyalty';
import { DailyTaskBody } from '../../../types/interfaces/loyalty/tasks';

export const saveTaskProgress = async (investor: Investor, loyaltyTask: LoyaltyTask, requestBody: any) => {
  if (loyaltyTask.type === LoyaltyTaskType.Daily) {
    const taskProgress = await taskProgressModel.findOrCreateTaskProgress(investor.id, loyaltyTask);
    const questProgress = await getQuestProgress(investor.id, loyaltyTask.loyaltyProjectId);

    const taskAlreadyInDone = await isTaskAlreadyInDone(taskProgress.id, requestBody);
    if (taskAlreadyInDone) return taskProgress;

    const completedAt = await taskProgressModel.updateOrCreateTaskProgress(investor.id, loyaltyTask, requestBody);
    if (completedAt) {
      const subTask = (loyaltyTask.body as DailyTaskBody).subTasks.find((subTask) => subTask.id === requestBody.id);

      questProgress.earnedPoints += subTask!.points;
      if (completedAt) questProgress.lastCompletedAt = completedAt;

      await questProgressModel.update(questProgress);
    }
    return await taskProgressModel.getByInvestorAndTaskId(investor.id, loyaltyTask.id);
  }

  if (loyaltyTask.type === LoyaltyTaskType.CustomWebhook) {
    const questProgress = await getQuestProgress(investor.id, loyaltyTask.loyaltyProjectId);

    const taskAlreadyInDone = await isTaskAlreadyInDone(investor.id, loyaltyTask);

    if (taskAlreadyInDone) return;

    questProgress.earnedPoints += loyaltyTask.points;
    questProgress.lastCompletedAt = new Date(Date.now());
    await questProgressModel.update(questProgress);
    return await taskProgressModel.findOrCreateTaskProgressForCustomWebhook(investor.id, loyaltyTask, requestBody);
  }
};
