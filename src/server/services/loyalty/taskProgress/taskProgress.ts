import { Investor, LoyaltyTask, TaskProgress } from '../../../../db/entity';
import { taskProgressModel } from '../../../../db/models';
import { isTaskAlreadyInDone } from '../questProgress/isTaskAlreadyInDone';
import { LoyaltyTaskType } from '../../../types/interfaces/loyalty';
import { QuizLoyaltyTaskBody } from '../../../types/interfaces/loyalty/tasks';
import { saveImage } from '../../image';
import { ImageMimeType } from '../../../types/interfaces/image';
import { customAlphabet } from 'nanoid';
import { QuizProgressBody } from '../../../../db/types/interfaces/taskProgress/quiz.types';
import { InviteTaskProgressBody } from '../../../../db/types/interfaces/taskProgress/inviteTask.types';

export const saveTaskProgress = async (
  investor: Investor,
  loyaltyTask: LoyaltyTask,
  requestBody: any,
): Promise<TaskProgress> => {
  switch (loyaltyTask.type) {
    case LoyaltyTaskType.Daily: {
      const taskProgress = await taskProgressModel.findOrCreateDailyTaskProgress(investor.id, loyaltyTask);

      const taskAlreadyInDone = await isTaskAlreadyInDone({
        progressId: taskProgress.id,
        investorId: investor.id,
        loyaltyTask,
        requestBody,
      });
      if (taskAlreadyInDone) return taskProgress;

      await taskProgressModel.updateOrCreateDailyTaskProgress(investor.id, loyaltyTask, requestBody);

      return (await taskProgressModel.getByInvestorAndTaskId(investor.id, loyaltyTask.id)) as TaskProgress;
    }
    case LoyaltyTaskType.CustomWebhook: {
      const taskAlreadyInDone = await isTaskAlreadyInDone({
        investorId: investor.id,
        progressId: investor.id,
        loyaltyTask,
      });

      if (taskAlreadyInDone)
        return (await taskProgressModel.getByInvestorAndTaskId(investor, loyaltyTask.id)) as TaskProgress;

      return await taskProgressModel.findOrCreateTaskProgressForCustomWebhook(investor.id, loyaltyTask, requestBody);
    }
    case LoyaltyTaskType.Quiz: {
      const _taskProgress = (await taskProgressModel.getByInvestorAndTaskId(
        investor.id,
        loyaltyTask.id,
      )) as TaskProgress;

      if (
        _taskProgress &&
        (loyaltyTask.body as QuizLoyaltyTaskBody).maxAnswers &&
        !((loyaltyTask.body as QuizLoyaltyTaskBody).maxAnswers > (_taskProgress.json as QuizProgressBody[]).length)
      )
        return _taskProgress;

      const { taskProgress } = await taskProgressModel.updateOrCreateQuizTaskProgress(
        investor.id,
        loyaltyTask,
        requestBody,
      );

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

      return taskProgress;
    }
    case LoyaltyTaskType.Invite: {
      const code = customAlphabet('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', 7)();
      const taskProgress = await taskProgressModel.findOrCreateInviteTaskProgress(investor.id, loyaltyTask, {
        inviteCode: code,
        invitedInvestorIds: [],
        ...loyaltyTask.body,
      });
      return taskProgress;
    }
    default:
      return (await taskProgressModel.getByInvestorAndTaskId(investor, loyaltyTask.id)) as TaskProgress;
  }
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
