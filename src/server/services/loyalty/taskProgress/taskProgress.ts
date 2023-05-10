import { Investor, LoyaltyTask } from '../../../../db/entity';
import { taskProgressModel } from '../../../../db/models/taskProgressModel';
import { isTaskAlreadyInDone } from '../questProgress/isTaskAlreadyInDone';
import { questProgressModel } from '../../../../db/models';
import { getQuestProgress } from '../questProgress';

export const saveTaskProgress = async (investor: Investor, loyaltyTask: LoyaltyTask, requestBody: any) => {
  const taskProgress = await taskProgressModel.findOrCreateTaskProgress(investor.id, loyaltyTask, requestBody);
  const questProgress = await getQuestProgress(investor.id, loyaltyTask.loyaltyProjectId);

  const taskAlreadyInDone = await isTaskAlreadyInDone(taskProgress.id, loyaltyTask);
  if (taskAlreadyInDone) return;

  if (taskProgress.loyaltyTask.type !== 'daily') {
    questProgress.earnedPoints += loyaltyTask.points;

    await questProgressModel.update(questProgress);
  }

  return await questProgressModel.getByInvestorIdAndProjectId(investor.id, loyaltyTask.loyaltyProjectId);
};
