import { Investor, LoyaltyTask } from '../../../../db/entity';
import { taskProgressModel } from '../../../../db/models/taskProgressModel';
import { isTaskAlreadyInDone } from '../questProgress/isTaskAlreadyInDone';
import { questProgressModel } from '../../../../db/models';
import { getQuestProgress } from '../questProgress';
import { LoyaltyTaskType } from '../../../types/interfaces/loyalty';

export const saveTaskProgress = async (investor: Investor, loyaltyTask: LoyaltyTask, requestBody: any) => {
  const taskProgress = await taskProgressModel.updateOrCreateTaskProgress(investor.id, loyaltyTask, requestBody);
  const questProgress = await getQuestProgress(investor.id, loyaltyTask.loyaltyProjectId);

  const taskAlreadyInDone = await isTaskAlreadyInDone(taskProgress.id, loyaltyTask);
  if (taskAlreadyInDone) return;

  if (loyaltyTask.type === LoyaltyTaskType.Daily) {
    questProgress.earnedPoints += taskProgress.earnedAdditionalPoints;

    await questProgressModel.update(questProgress);
  }

  return await taskProgressModel.getByInvestorAndProjectId(investor.id, loyaltyTask.loyaltyProjectId);
};
