import { Investor, LoyaltyTask, TaskProgress } from '../../../../db/entity';
import { questProgressModel, taskProgressModel } from '../../../../db/models';
import { getQuestProgress } from '../questProgress';
import { isTaskAlreadyInDone } from '../questProgress/isTaskAlreadyInDone';
import { LoyaltyTaskType } from '../../../types/interfaces/loyalty';
import { DailyTaskBody, FulfilledLoyaltyTaskBody } from '../../../types/interfaces/loyalty/tasks';

export const saveTaskProgress = async (
  investor: Investor,
  loyaltyTask: LoyaltyTask,
  requestBody: any,
): Promise<TaskProgress> => {
  switch (loyaltyTask.type) {
    case LoyaltyTaskType.Daily: {
      const taskProgress = await taskProgressModel.findOrCreateDailyTaskProgress(investor.id, loyaltyTask);
      const questProgress = await getQuestProgress(investor.id, loyaltyTask.loyaltyProjectId);

      const taskAlreadyInDone = await isTaskAlreadyInDone(taskProgress.id, requestBody);
      if (taskAlreadyInDone) return taskProgress;

      const completedAt = await taskProgressModel.updateOrCreateDailyTaskProgress(
        investor.id,
        loyaltyTask,
        requestBody,
      );
      if (completedAt) {
        const subTask = (loyaltyTask.body as DailyTaskBody).subTasks.find((subTask) => subTask.id === requestBody.id);

        questProgress.earnedPoints += subTask!.points;
        if (completedAt) questProgress.lastCompletedAt = completedAt;

        await questProgressModel.update(questProgress);
      }
      return (await taskProgressModel.getByInvestorAndTaskId(investor.id, loyaltyTask.id)) as TaskProgress;
    }
    case LoyaltyTaskType.CustomWebhook: {
      const questProgress = await getQuestProgress(investor.id, loyaltyTask.loyaltyProjectId);

      const taskAlreadyInDone = await isTaskAlreadyInDone(investor.id, loyaltyTask);

      if (taskAlreadyInDone)
        return (await taskProgressModel.getByInvestorAndTaskId(investor, loyaltyTask.id)) as TaskProgress;

      questProgress.earnedPoints += loyaltyTask.points;
      questProgress.lastCompletedAt = new Date(Date.now());
      await questProgressModel.update(questProgress);
      return await taskProgressModel.findOrCreateTaskProgressForCustomWebhook(investor.id, loyaltyTask, requestBody);
    }
    case LoyaltyTaskType.Fulfilled: {
      const _taskProgress = (await taskProgressModel.getByInvestorAndTaskId(
        investor.id,
        loyaltyTask.id,
      )) as TaskProgress;

      if (_taskProgress && !((loyaltyTask.body as FulfilledLoyaltyTaskBody).maxAnswers > _taskProgress.json.length))
        return _taskProgress;

      const { taskProgress, completed } = await taskProgressModel.updateOrCreateOpenQuizTaskProgress(
        investor.id,
        loyaltyTask,
        requestBody,
      );

      if (completed) {
        const questProgress = await getQuestProgress(investor.id, loyaltyTask.loyaltyProjectId);

        questProgress.earnedPoints += loyaltyTask.points;
        questProgress.lastCompletedAt = new Date();
        await questProgressModel.update(questProgress);
      }

      return taskProgress as TaskProgress;
    }
    default:
      return (await taskProgressModel.getByInvestorAndTaskId(investor, loyaltyTask.id)) as TaskProgress;
  }
};

export const validateTaskProgress = async (taskProgress: TaskProgress, loyaltyTask: LoyaltyTask, requestBody: any) => {
  if (loyaltyTask.type === LoyaltyTaskType.Fulfilled) {
    const taskBody = loyaltyTask.body as FulfilledLoyaltyTaskBody;
    let body = '';
    const isValid = taskBody.answers.map((a) => a.toLowerCase()).includes(requestBody.answer.toLowerCase());
    if (!isValid) {
      console.log('taskProgress.json.length', taskProgress.json.length);
      console.log('taskProgress.json.length', taskProgress.json);
      const attemptsLeftNumber = taskBody.maxAnswers - taskProgress.json.length;
      body = `Answer is incorrect. You have ${attemptsLeftNumber} attempts left.`;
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
