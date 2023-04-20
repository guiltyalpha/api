import { Investor, QuestTask } from '../../../../db/entity';
import { questProgressModel } from '../../../../db/models/questProgressModel';
import { isTaskAlreadyInDone } from './isTaskAlreadyInDone';
import { scoringTask } from './scoringTask';

export const saveQuestProgress = async (investor: Investor, loyaltyTask: QuestTask, requestBody: any) => {
  const questProgress = await getQuestProgress(investor.id, loyaltyTask.projectId);

  const taskAlreadyInDone = await isTaskAlreadyInDone(questProgress.id, loyaltyTask);
  if (taskAlreadyInDone) return;

  await scoringTask(questProgress, loyaltyTask, requestBody);

  questProgress.earnedPoints += loyaltyTask.points;

  await questProgressModel.update(questProgress);

  return await questProgressModel.getByInvestorIdAndProjectIdWithRelations(investor.id, loyaltyTask.projectId, [
    'questCompletedTasks',
    'questCompletedFulfilledTasks',
    'suggestions',
    'questCompletedTwitterUnlimitedTasks',
  ]);
};

const getQuestProgress = async (userId: number, questId: number) => {
  let questProgress = await questProgressModel.getByInvestorIdAndProjectId(userId, questId);

  if (questProgress) return questProgress;

  questProgress = await questProgressModel.create({ userId, questId });
  return questProgress;
};
