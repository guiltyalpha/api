import { Investor, LoyaltyTask, TaskProgress } from '../../../../db/entity';
import { taskProgressModel } from '../../../../db/models';
import { isTaskAlreadyInDone } from '../questProgress/isTaskAlreadyInDone';
import { LoyaltyTaskType } from '../../../types/interfaces/loyalty';
import {
  DailyTaskBody,
  DailyTaskProgressBody,
  InviteTaskBody,
  QuizLoyaltyTaskBody,
} from '../../../types/interfaces/loyalty/tasks';
import { QuizProgressBody } from '../../../../db/types/interfaces/taskProgress/quiz.types';
import { scoringTask } from '../questProgress/scoringTask';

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

export const addInvitePointsForInviter = async (
  investorId: number,
  loyaltyTask: LoyaltyTask,
  requestBody?: any,
): Promise<any> => {
  const inviterTaskProgress = await taskProgressModel.getInviterTaskProgress(
    investorId,
    Number(loyaltyTask.loyaltyProjectId),
  );

  if (!inviterTaskProgress) {
    return false;
  }

  if (loyaltyTask.type !== LoyaltyTaskType.Daily && loyaltyTask.type !== LoyaltyTaskType.Quiz) {
    inviterTaskProgress.earnedPoints += parseFloat(
      ((+loyaltyTask.points / 100) * +(inviterTaskProgress.loyaltyTask.body as InviteTaskBody).scorePercentage).toFixed(
        2,
      ),
    );
  } else if (loyaltyTask.type === LoyaltyTaskType.Daily) {
    const subTask = (loyaltyTask.body as DailyTaskBody).subTasks.find(
      (subTask) =>
        new Date(subTask.startAt).getTime() <= new Date().getTime() &&
        new Date().getTime() <= new Date(subTask.endAt).getTime(),
    );

    const taskProgress = await taskProgressModel.getByInvestorAndTaskId(investorId, loyaltyTask.id);

    if (!subTask) {
      return true;
    } else if (subTask && !taskProgress) {
      // we need this if block because on first daily task complete task progress is not created yet
      inviterTaskProgress.earnedPoints += parseFloat(
        ((+subTask.points / 100) * +(inviterTaskProgress.loyaltyTask.body as InviteTaskBody).scorePercentage).toFixed(
          2,
        ),
      );
    } else if (subTask && taskProgress) {
      for (const dailyTaskProgress of taskProgress.json as DailyTaskProgressBody[]) {
        if (dailyTaskProgress.id === subTask.id) {
          return true;
        }
      }

      inviterTaskProgress.earnedPoints += parseFloat(
        ((+subTask.points / 100) * +(inviterTaskProgress.loyaltyTask.body as InviteTaskBody).scorePercentage).toFixed(
          2,
        ),
      );
    }
  } else if (loyaltyTask.type === LoyaltyTaskType.Quiz) {
    const status = (loyaltyTask.body as QuizLoyaltyTaskBody).answers
      .map((a) => a.toLowerCase())
      .includes(requestBody.answer.toLowerCase());

    if (!status) {
      return true;
    }

    inviterTaskProgress.earnedPoints += parseFloat(
      ((+loyaltyTask.points / 100) * +(inviterTaskProgress.loyaltyTask.body as InviteTaskBody).scorePercentage).toFixed(
        2,
      ),
    );
  }

  taskProgressModel.save([inviterTaskProgress]);

  return true;
};
