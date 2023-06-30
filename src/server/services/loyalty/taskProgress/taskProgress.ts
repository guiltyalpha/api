import { Investor, LoyaltyTask, TaskProgress } from '../../../../db/entity';
import { questProgressModel, taskProgressModel } from '../../../../db/models';
import { getQuestProgress } from '../questProgress';
import { isTaskAlreadyInDone } from '../questProgress/isTaskAlreadyInDone';
import { LoyaltyTaskType } from '../../../types/interfaces/loyalty';
import { DailyTaskBody, FulfilledLoyaltyTaskBody } from '../../../types/interfaces/loyalty/tasks';
import { OpenQuizProgressBody } from '../../../types/interfaces/loyalty/taskProgress/taskProgress.types';
import { compressImage, saveImage } from '../../image';
import { ImageMimeType } from '../../../types/interfaces/image';
import { customAlphabet } from 'nanoid';

export const saveTaskProgress = async (
  investor: Investor,
  loyaltyTask: LoyaltyTask,
  requestBody: any,
): Promise<TaskProgress> => {
  switch (loyaltyTask.type) {
    case LoyaltyTaskType.Daily: {
      const taskProgress = await taskProgressModel.findOrCreateDailyTaskProgress(investor.id, loyaltyTask);
      const questProgress = await getQuestProgress(investor.id, loyaltyTask.loyaltyProjectId);

      const taskAlreadyInDone = await isTaskAlreadyInDone({ progressId: taskProgress.id, loyaltyTask, requestBody });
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

      const taskAlreadyInDone = await isTaskAlreadyInDone({
        investorId: investor.id,
        progressId: investor.id,
        loyaltyTask,
      });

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

      if (
        _taskProgress &&
        (loyaltyTask.body as FulfilledLoyaltyTaskBody).maxAnswers &&
        !(
          (loyaltyTask.body as FulfilledLoyaltyTaskBody).maxAnswers >
          (_taskProgress.json as OpenQuizProgressBody[]).length
        )
      )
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
    case LoyaltyTaskType.ImageUpload: {
      // const compressedBuffer = await compressImage(requestBody.buffer);
      const compressedSize = requestBody.buffer.toString().length;
      const fileName = `imageUploadTask_${requestBody.originalname}_${new Date().getTime()}`;
      const imageUrl = await saveImage({
        name: fileName,
        data: compressedSize.buffer,
        size: compressedSize,
        mimeType: ImageMimeType.PNG,
      });

      if (!imageUrl) throw new Error('Image upload failed');

      const taskProgress = await taskProgressModel.createImageUploadTaskProgress(investor.id, loyaltyTask, imageUrl);

      const questProgress = await getQuestProgress(investor.id, loyaltyTask.loyaltyProjectId);

      questProgress.earnedPoints += loyaltyTask.points;
      questProgress.lastCompletedAt = new Date();
      await questProgressModel.update(questProgress);
      return taskProgress;
    }
    case LoyaltyTaskType.Invite: {
      const questProgress = await getQuestProgress(investor.id, loyaltyTask.loyaltyProjectId);
      const code = customAlphabet('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', 7)();
      questProgress.questInvitationCode = code;
      questProgress.lastCompletedAt = new Date(Date.now());
      await questProgressModel.update(questProgress);
      const taskProgress = await taskProgressModel.findOrCreateInviteTaskProgress(investor.id, loyaltyTask, {
        inviteCode: code,
        inviteCount: 0,
        ...loyaltyTask.body,
      });
      return taskProgress;
    }
    default:
      return (await taskProgressModel.getByInvestorAndTaskId(investor, loyaltyTask.id)) as TaskProgress;
  }
};

export const validateTaskProgress = async (taskProgress: TaskProgress, loyaltyTask: LoyaltyTask, requestBody: any) => {
  if (loyaltyTask.type === LoyaltyTaskType.Fulfilled) {
    const taskBody = loyaltyTask.body as FulfilledLoyaltyTaskBody;
    let body: any = {
      answer: requestBody.answer,
    };
    const isValid = taskBody.answers.map((a) => a.toLowerCase()).includes(requestBody.answer.toLowerCase());
    if (!isValid) {
      const attemptsLeftNumber = taskBody.maxAnswers
        ? taskBody.maxAnswers - (taskProgress.json as OpenQuizProgressBody[]).length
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
