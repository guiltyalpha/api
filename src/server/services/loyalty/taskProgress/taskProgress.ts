import { Investor, LoyaltyTask } from '../../../../db/entity';
import { taskProgressModel } from '../../../../db/models/taskProgressModel';
import { isTaskAlreadyInDone } from '../questProgress/isTaskAlreadyInDone';
import { questProgressModel } from '../../../../db/models';
import { getQuestProgress } from '../questProgress';
import { LoyaltyTaskType } from '../../../types/interfaces/loyalty';

export const saveTaskProgress = async (investor: Investor, loyaltyTask: LoyaltyTask, requestBody: any) => {
  const taskProgress = await taskProgressModel.findOrCreateTaskProgress(investor.id, loyaltyTask);
  const questProgress = await getQuestProgress(investor.id, loyaltyTask.loyaltyProjectId);

  const taskAlreadyInDone = await isTaskAlreadyInDone(taskProgress.id, requestBody);
  if (taskAlreadyInDone) return taskProgress;

  const updatedTaskProgress = await taskProgressModel.updateOrCreateTaskProgress(investor.id, loyaltyTask, requestBody);

  if (loyaltyTask.type === LoyaltyTaskType.Daily) {
    questProgress.earnedPoints += updatedTaskProgress.earnedAdditionalPoints;

    await questProgressModel.update(questProgress);
  }

  return await taskProgressModel.getByInvestorAndTaskId(investor.id, loyaltyTask.id);
};
