import { Investor, LoyaltyTask } from '../../../../db/entity';
import { questProgressModel } from '../../../../db/models';
import { isTaskAlreadyInDone } from './isTaskAlreadyInDone';
import { scoringTask } from './scoringTask';

export const saveQuestProgress = async (investor: Investor, loyaltyTask: LoyaltyTask, requestBody: any) => {
  const questProgress = await getQuestProgress(investor.id, loyaltyTask.loyaltyProjectId);

  const taskAlreadyInDone = await isTaskAlreadyInDone({
    investorId: investor.id,
    progressId: questProgress.id,
    loyaltyTask,
  });
  if (taskAlreadyInDone) return;

  const completedAt = await scoringTask(questProgress, loyaltyTask, requestBody);

  questProgress.earnedPoints += loyaltyTask.points;
  if (completedAt) questProgress.lastCompletedAt = completedAt;

  await questProgressModel.update(questProgress);

  return await questProgressModel.getByInvestorIdAndProjectIdWithRelations(investor.id, loyaltyTask.loyaltyProjectId, [
    'questCompletedTasks',
    'questCompletedFulfilledTasks',
    'questCompletedTwitterUnlimitedTasks',
    'questCompletedOnChainTasks',
  ]);
};

export const getQuestProgress = async (investorId: number, loyaltyProjectId: number) => {
  let questProgress = await questProgressModel.getByInvestorIdAndProjectId(investorId, loyaltyProjectId);

  if (questProgress) return questProgress;

  questProgress = await questProgressModel.create({ investorId, loyaltyProjectId });
  return questProgress;
};
