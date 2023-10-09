import { In, getRepository } from 'typeorm';
import { investorModel, taskProgressModel } from '../../../../db/models';
import { loyaltyTaskModel } from '../../../../db/models/loyaltyTaskModel';

import { LoyaltyProject, LoyaltyTask, TaskProgress } from '../../../../db/entity';
import { isTaskCompleted } from './complete';
import { getStatusOfSubTask, loyaltyTaskBodyMapper } from './loyaltyTaskBody';
import { getLocalization } from '../../localization';
import {
  addInvitePointsForInviter,
  createTaskProgress,
  isCompletedAllTasksInQuest,
  isFirstCompletedTaskInQuest,
  isTaskAlreadyInDone,
  validateTaskProgress,
} from '../taskProgress';
import { DailyTaskBody, QuizLoyaltyTaskBody } from '../../../../db/types/interfaces/loyalty/tasks';
import { DailyTaskProgressBody } from '../../../../db/types/interfaces/taskProgress/dailyTask.types';
import { NotFoundError, NotFoundErrorKeys } from '../../../errors/NotFoundError';
import { getConfig } from '../../../config';
import { Logger } from '../../logger';
import { BadRequestError, BadRequestErrorKeys } from '../../../errors';
import { verifyReCaptcha } from '../../recaptcha';
import { LoyaltyTaskType, QuestType } from '../../../../db/types/interfaces/loyalty';
import { NotificationsServerService } from '../../notifications.service';
import { addExperience } from '../../experience';
import { QuizProgressBody } from '../../../../db/types/interfaces/taskProgress/quiz.types';
const logger = new Logger();

const { DISABLE_CAPTCHA } = getConfig();

export const completeLoyaltyTask = async (
  investorId: number,
  loyaltyTaskId: number,
  requestBody,
  language,
  recaptchaToken?: string | null,
) => {
  const result = {
    status: false,
    body: {},
  } as {
    status: boolean;
    body: Record<string, string | number | boolean>;
    loyaltyTask?: LoyaltyTask;
  };

  const investor = await investorModel.getByInvestorId(investorId);

  if (!investor) {
    throw new NotFoundError(NotFoundErrorKeys.NotFound, `user doesn't exist`);
  }

  const loyaltyTask = await getLoyaltyTask(loyaltyTaskId);

  if (!loyaltyTask) {
    throw new NotFoundError(NotFoundErrorKeys.NotFound, `quest task doesn't exist`);
  }

  result.loyaltyTask = loyaltyTask;

  if (
    loyaltyTask.type !== LoyaltyTaskType.SignUp &&
    !DISABLE_CAPTCHA &&
    typeof recaptchaToken !== 'undefined' &&
    (!recaptchaToken || !(await verifyReCaptcha(recaptchaToken)))
  ) {
    throw new BadRequestError(BadRequestErrorKeys.ReCaptchaTokenInvalid);
  }

  const taskActive = await isTaskActive(loyaltyTask);
  if (!taskActive) {
    return result;
  }

  const taskAlreadyInDone = await isTaskAlreadyInDone({
    investorId: investor.id,
    loyaltyTask,
    requestBody,
  });

  if (taskAlreadyInDone) {
    logger.info('loyaltyTask ${loyaltyTaskId} is already done');
    return result;
  }

  const completed = await isTaskCompleted(investor.id, loyaltyTask, requestBody, language);
  let isRequiredTasksCompleted = true;
  if (!loyaltyTask.required) {
    isRequiredTasksCompleted = await isAllRequiredTasksCompleted(investor.id, loyaltyTask.loyaltyProjectId);
  }

  if (completed.status && isRequiredTasksCompleted) {
    await addInvitePointsForInviter(investorId, loyaltyTask, requestBody);
    const taskProgress = await createTaskProgress(investorId, loyaltyTask, completed.json, requestBody, language);

    result.body = await getTasksBody(loyaltyTask, investor.id, taskProgress, language);
    result.status = completed.status;
  }

  if (completed.status === false && loyaltyTask.type === LoyaltyTaskType.Quiz) {
    const taskProgress = await taskProgressModel.updateOrCreateQuizTaskProgress(investorId, loyaltyTask, requestBody);
    if ((taskProgress?.json as QuizProgressBody[]).length > (loyaltyTask.body as QuizLoyaltyTaskBody).maxAnswers) {
      throw new BadRequestError(
        BadRequestErrorKeys.NotValidDataProvided,
        'You have reached max attempts for this task',
      );
    }

    //TODO: validateTaskProgress rename, just responsible for quest
    const { isValid, body } = await validateTaskProgress(taskProgress, loyaltyTask, requestBody);

    if (!isValid && body) {
      result.body = body;
    } else {
      result.body = await getTasksBody(loyaltyTask, investor.id, taskProgress, language);
      result.status = completed.status;
    }
  }

  if (completed.status) {
    const isCompletedAllTasks = await isCompletedAllTasksInQuest(investor.id, loyaltyTask.loyaltyProjectId);
    if (isCompletedAllTasks) {
      await addExperience(
        investor.id,
        {
          experienceType: 'completeAllTasks',
        },
        loyaltyTask.loyaltyProjectId,
      );

      if (loyaltyTask.loyaltyProject.projectType === QuestType.Guaranteed) {
        await NotificationsServerService.notifyGuaranteedWinners(loyaltyTask.loyaltyProject, [investor.id]);
        await addExperience(investorId, {
          experienceType: 'winGuaranteedQuest',
        });
      }
    } else {
      const isFirstTaskInQuest = await isFirstCompletedTaskInQuest(investor.id, loyaltyTask.loyaltyProjectId);
      if (isFirstTaskInQuest) {
        await addExperience(
          investor.id,
          {
            experienceType: 'completeFirstTask',
          },
          loyaltyTask.loyaltyProjectId,
        );
      }
    }
  }
  return result;
};

// TODO: [pultik] why not move this to the loyaltyTask model?
const getLoyaltyTask = async (loyaltyTaskId: number) => {
  const loyaltyTask = await getRepository(LoyaltyTask).findOne({
    where: {
      id: loyaltyTaskId,
    },
    relations: ['loyaltyProject'],
  });

  if (!loyaltyTask) {
    throw new NotFoundError(NotFoundErrorKeys.NotFound, `quest task doesn't exist`);
  }

  return loyaltyTask;
};

export const getTasksBody = async (
  loyaltyTask: LoyaltyTask,
  investorId: number | undefined,
  taskProgress: TaskProgress | undefined,
  language?: string,
) => {
  if (language != 'en' && language != undefined) {
    if (loyaltyTask.body.description != null) {
      if (loyaltyTask.body.description) {
        const localizedData = await getLocalization(loyaltyTask.localizationId, language, 'description');
        if (localizedData) loyaltyTask.body.description = localizedData;
      }
    }
    if (isOnboardingTask(loyaltyTask)) {
      if ('videoId' in loyaltyTask.body && loyaltyTask.body.videoId) {
        const localizedField = await getLocalization(loyaltyTask.localizationId, language, 'videoId');
        if (localizedField) loyaltyTask.body.videoId = localizedField;
      }
      if ('buttonText' in loyaltyTask.body && loyaltyTask.body.buttonText) {
        const localizedField = await getLocalization(loyaltyTask.localizationId, language, 'buttonText');
        if (localizedField) loyaltyTask.body.buttonText = localizedField;
      }
      if ('onboardingTitle' in loyaltyTask.body && loyaltyTask.body.onboardingTitle) {
        const localizedField = await getLocalization(loyaltyTask.localizationId, language, 'onboardingTitle');
        if (localizedField) loyaltyTask.body.onboardingTitle = localizedField;
      }
      if ('onboardingDescription' in loyaltyTask.body && loyaltyTask.body.onboardingDescription) {
        const localizedField = await getLocalization(loyaltyTask.localizationId, language, 'onboardingDescription');
        if (localizedField) loyaltyTask.body.onboardingDescription = localizedField;
      }
    }
  }
  return loyaltyTaskBodyMapper(loyaltyTask, investorId, taskProgress);
};

export const isOnboardingTask = (loyaltyTask: LoyaltyTask) => {
  if ('isOnboardingTask' in loyaltyTask.body) {
    return loyaltyTask.body.isOnboardingTask;
  }

  return false;
};

export const getSubTaskOfQuestTask = async (loyaltyTaskId: number, subTaskId: number, investorId?: number) => {
  const loyaltyTask = await loyaltyTaskModel.getByLoyaltyTaskId(loyaltyTaskId);

  if (!loyaltyTask) {
    throw new NotFoundError(NotFoundErrorKeys.NotFound, `quest task doesn't exist`);
  }

  const taskBody = loyaltyTask.body as DailyTaskBody;

  if (!taskBody.subTasks) throw new NotFoundError(NotFoundErrorKeys.NotFound, `loyaltyTask subTasks doesn't exist`);

  let selectedSubTask: any = taskBody.subTasks.find((item) => item.id === subTaskId);
  selectedSubTask = {
    ...selectedSubTask,
    status: getStatusOfSubTask(selectedSubTask),
  };

  if (investorId) {
    const taskProgress = await taskProgressModel.getByInvestorAndTaskId(investorId, loyaltyTask.id);

    if (!taskProgress) return selectedSubTask;

    const completedSubTask = (taskProgress?.json as DailyTaskProgressBody[]).find((item) => item.id === subTaskId);

    if (completedSubTask) {
      selectedSubTask = {
        ...selectedSubTask,
        ...completedSubTask,
      };
    }
  }

  return selectedSubTask;
};

export const isAllRequiredTasksCompleted = async (investorId: number, loyaltyProjectId: number): Promise<boolean> => {
  const loyaltyTasks = await loyaltyTaskModel.getByLoyaltyProjectId(loyaltyProjectId);

  if (!loyaltyTasks) {
    throw new NotFoundError(NotFoundErrorKeys.NotFound, `quest tasks doesn't exist`);
  }
  const requiredTasks = loyaltyTasks.filter((task) => task.required);

  const taskProgresses = await taskProgressModel.getByConditionsWithRelations({
    investorId: investorId,
    loyaltyTaskId: In(requiredTasks.map((task) => task.id)),
  });

  await taskProgressModel.getByInvestorAndProjectId(investorId, loyaltyProjectId);

  if (taskProgresses.length === requiredTasks.length) {
    return true;
  }

  return false;
};

export const isTaskActive = async (loyaltyTask: LoyaltyTask) => {
  const dateNow = new Date();

  const loyaltyProject = await getRepository(LoyaltyProject).findOneOrFail({
    where: { id: loyaltyTask.loyaltyProjectId },
  });
  const isProjectActive = new Date(loyaltyProject.startAt) < dateNow && dateNow < new Date(loyaltyProject.endAt);

  if (!isProjectActive) return false;

  loyaltyTask.startAt = loyaltyTask.startAt || loyaltyProject.startAt;
  loyaltyTask.endAt = loyaltyTask.endAt || loyaltyProject.endAt;

  return new Date(loyaltyTask.startAt) < dateNow && dateNow < new Date(loyaltyTask.endAt);
};
