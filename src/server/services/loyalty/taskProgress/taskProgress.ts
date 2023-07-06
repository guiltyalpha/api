import { Investor, LoyaltyTask, TaskProgress } from '../../../../db/entity';
import { taskProgressModel } from '../../../../db/models';
import { isTaskAlreadyInDone } from '../questProgress/isTaskAlreadyInDone';
import { LoyaltyTaskType } from '../../../types/interfaces/loyalty';
import { QuizLoyaltyTaskBody } from '../../../types/interfaces/loyalty/tasks';
import { QuizProgressBody } from '../../../../db/types/interfaces/taskProgress/quiz.types';
import { InviteTaskProgressBody } from '../../../../db/types/interfaces/taskProgress/inviteTask.types';
import { scoringTask } from '../questProgress/scoringTask';

export const saveTaskProgress = async (
  investor: Investor,
  loyaltyTask: LoyaltyTask,
  requestBody: any,
): Promise<TaskProgress> => {
  const taskAlreadyInDone = await isTaskAlreadyInDone({
    investorId: investor.id,
    loyaltyTask,
    requestBody,
  });
  if (taskAlreadyInDone) return taskAlreadyInDone;

  return scoringTask(investor.id, loyaltyTask, requestBody);
};

export const validateTaskProgress = async (taskProgress: TaskProgress, loyaltyTask: LoyaltyTask, requestBody: any) => {
  if (loyaltyTask.type === LoyaltyTaskType.Quiz) {
    const taskBody = loyaltyTask.body as QuizLoyaltyTaskBody;
    let body: any = {
      answer: requestBody.answer,
    };
    const isValid = taskBody.answers.map((a) => a.toLowerCase()).includes(requestBody.answer.toLowerCase());
    if (!isValid) {
      const attemptsLeftNumber = taskBody.maxAnswers
        ? taskBody.maxAnswers - (taskProgress.json as QuizProgressBody[]).length
        : 0;
      body = {
        ...body,
        completed: false,
        attemptsLeftNumber,
      };
    }

    return {
      isValid,
      body,
    };
  }

  return {
    isValid: true,
  };
};

export const addInvitePointsForInviter = async (investorId: number, loyaltyTask: LoyaltyTask): Promise<any> => {
  const inviterTaskProgress = await taskProgressModel.getInviterTaskProgressByInvestorId(
    investorId,
    Number(loyaltyTask.loyaltyProjectId),
  );
  if (!inviterTaskProgress) {
    return false;
  }

  const json = inviterTaskProgress.json as InviteTaskProgressBody;
  inviterTaskProgress.earnedPoints += parseFloat(((+loyaltyTask.points / 100) * +json.scorePercentage).toFixed(2));
  taskProgressModel.save([inviterTaskProgress]);

  return true;
};
