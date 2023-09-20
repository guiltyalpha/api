import { LoyaltyTask } from '../../../../db/entity';
import { LoyaltyTaskType } from '../../../../db/types/interfaces/loyalty';
import { taskProgressModel } from '../../../../db/models';
import { DailyStatus, DailyTaskProgressBody } from '../../../../db/types/interfaces/taskProgress/dailyTask.types';
import { QuizProgressBody } from '../../../../db/types/interfaces/taskProgress/quiz.types';

export const isTaskAlreadyInDone = async ({
  investorId,
  loyaltyTask,
  requestBody,
}: {
  investorId: number;
  loyaltyTask: LoyaltyTask;
  requestBody?: any;
}): Promise<boolean> => {
  switch (loyaltyTask.type) {
    case LoyaltyTaskType.Quiz:
      return quizChecker(investorId, loyaltyTask.id, requestBody);
    case LoyaltyTaskType.Daily:
      return dailyTaskChecker(investorId, loyaltyTask.id, requestBody);
    case LoyaltyTaskType.Invite:
      return false;
    default:
      return defaultChecker(investorId, loyaltyTask.id);
  }
};

const quizChecker = async (investorId: number, loyaltyTaskId: number, requestBody: any) => {
  const taskProgress = await taskProgressModel.getOneByConditionsWithRelations({ investorId, loyaltyTaskId });

  if (!taskProgress) return false;

  if ((taskProgress.json as QuizProgressBody[]).find((answer) => answer.id === requestBody.id)) {
    return true;
  } else return false;
};

const dailyTaskChecker = async (investorId: number, loyaltyTaskId: number, requestBody: any) => {
  const taskProgress = await taskProgressModel.getOneByConditionsWithRelations({ investorId, loyaltyTaskId });

  if (!taskProgress) return false;

  if (
    (taskProgress.json as DailyTaskProgressBody[]).find(
      (subTask) => subTask.status === DailyStatus.Confirmed && subTask.id === requestBody.id,
    )
  ) {
    return true;
  } else return false;
};

const defaultChecker = async (investorId: number, loyaltyTaskId: number) => {
  const completedTask = await taskProgressModel.getOneByConditionsWithRelations({
    investorId,
    loyaltyTaskId,
  });

  if (completedTask && completedTask?.earnedPoints <= 0) {
    return false;
  }

  return Boolean(completedTask) || false;
};
