import { Investor, LoyaltyTask } from '../../../../db/entity';
import { taskProgressModel } from '../../../../db/models/taskProgressModel';
import { isTaskAlreadyInDone } from '../questProgress/isTaskAlreadyInDone';
import { questProgressModel } from '../../../../db/models';
import { getQuestProgress } from '../questProgress';

export const saveTaskProgress = async (investor: Investor, loyaltyTask: LoyaltyTask, requestBody: any) => {
  const taskProgress = await taskProgressModel.updateOrCreateTaskProgress(investor.id, loyaltyTask, requestBody);
  const questProgress = await getQuestProgress(investor.id, loyaltyTask.loyaltyProjectId);

  const taskAlreadyInDone = await isTaskAlreadyInDone(taskProgress.id, loyaltyTask);
  if (taskAlreadyInDone) return;

  if (taskProgress.completedAt) {
    questProgress.earnedPoints += taskProgress.earnedAdditionalPoints;

    await questProgressModel.update(questProgress);
  }

  return await taskProgressModel.getByInvestorAndProjectId(investor.id, loyaltyTask.loyaltyProjectId);
};
