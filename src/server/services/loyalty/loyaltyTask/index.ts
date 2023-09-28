import { getRepository } from 'typeorm';
import { logger } from '../../logger';
import { investorModel, taskProgressModel, twitterTokenModel } from '../../../../db/models';
import { loyaltyTaskModel } from '../../../../db/models/loyaltyTaskModel';

import { Investor, LoyaltyProject, LoyaltyTask, TaskProgress } from '../../../../db/entity';
import { isTaskCompleted } from './loyaltyTaskTypes';
import { getStatusOfSubTask, loyaltyTaskBodyMapper } from './loyaltyTaskBody';
import { getLocalization } from '../../localization';
import { sendMessage } from '../../../../db/helpers/rabbitmq';
import {
  addInvitePointsForInviter,
  createTaskProgress,
  isCompletedAllTasksInQuest,
  isFirstCompletedTaskInQuest,
  validateTaskProgress,
} from '../taskProgress/taskProgress';
import { getAdditionalProgramEnd } from './unlimitedFeature';
import { DailyTaskBody, QuizLoyaltyTaskBody } from '../../../../db/types/interfaces/loyalty/tasks';
import { DailyTaskProgressBody } from '../../../../db/types/interfaces/taskProgress/dailyTask.types';
import { TwitterTaskProgressBody } from '../../../../db/types/interfaces/taskProgress/twitterUnlimited.types';
import { isTaskAlreadyInDone } from '../questProgress/isTaskAlreadyInDone';
import { scoringTask } from '../questProgress/scoringTask';
import { NotFoundError, NotFoundErrorKeys } from '../../../errors/NotFoundError';
import { verifyReCaptcha } from '../../recaptcha';
import { BadRequestError, BadRequestErrorKeys } from '../../../errors';
import { LoyaltyTaskType } from '../../../../db/types/interfaces/loyalty';
import { getConfig } from '../../../config';
import { Logger } from '../../../helpers';
import { QuizProgressBody } from '../../../../db/types/interfaces/taskProgress/quiz.types';
import { addExperience } from '../../experience';
const dataDogLogger = new Logger();

const $log = logger(__filename);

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
  };

  try {
    const investor = await investorModel.getByInvestorId(investorId);

    if (!investor) {
      throw new NotFoundError(NotFoundErrorKeys.NotFound, `investor doesn't exist`);
    }

    const loyaltyTask = await getLoyaltyTask(loyaltyTaskId);
    if (!loyaltyTask) {
      return result;
    }

    const completed = await isTaskCompleted(investor.id, loyaltyTask, requestBody, language);

    // TODO: maybe refactored logic with LoyaltyTaskType.Quiz/LoyaltyTaskType.Daily
    if (completed.status && loyaltyTask.type === LoyaltyTaskType.Daily) {
      const taskProgress = await taskProgressModel.updateOrCreateDailyTaskProgress(
        investorId,
        loyaltyTask,
        requestBody,
      );
      result.body = await getTasksBody(loyaltyTask, investor.id, taskProgress, language);
      result.status = completed.status;
    } else if (completed.status && loyaltyTask.type === LoyaltyTaskType.Quiz) {
      const taskProgress = await taskProgressModel.updateOrCreateQuizTaskProgress(investorId, loyaltyTask, requestBody);
      result.body = await getTasksBody(loyaltyTask, investor.id, taskProgress, language);
      if ((taskProgress?.json as QuizProgressBody[]).length > (loyaltyTask.body as QuizLoyaltyTaskBody).maxAnswers) {
        result.body = {};
      }
      result.status = completed.status;
    } else if (completed.status) {
      await addInvitePointsForInviter(investorId, loyaltyTask, requestBody);
      const taskProgress = await createTaskProgress(investorId, loyaltyTask, completed.json, requestBody, language);
      result.body = await getTasksBody(loyaltyTask, investor.id, taskProgress, language);
      result.status = completed.status;
    }

    if (completed.status) {
      const isCompletedAllTasks = await isCompletedAllTasksInQuest(investor.id, loyaltyTask.loyaltyProjectId);

      if (isCompletedAllTasks) {
        await addExperience(investor.id, {
          experienceType: 'completeAllTasks',
        });
      } else {
        const isFirstTaskInQuest = await isFirstCompletedTaskInQuest(investor.id, loyaltyTask.loyaltyProjectId);
        if (isFirstTaskInQuest)
          await addExperience(investor.id, {
            experienceType: 'completeFirstTask',
          });
      }
    }

    return result;
  } catch (error) {
    if (error) result.body = error;
    throw error;
  }
};

const getLoyaltyTask = async (loyaltyTaskId: number) => {
  const loyaltyTask = await getRepository(LoyaltyTask).findOne({
    where: {
      id: loyaltyTaskId,
    },
    relations: ['loyaltyProject'],
  });

  if (!loyaltyTask) throw new NotFoundError(NotFoundErrorKeys.NotFound, `loyaltyTask doesn't exist`);

  return loyaltyTask;
};

const isTaskActive = async (loyaltyTask: LoyaltyTask) => {
  const dateNow = new Date();

  const loyaltyProject = await getRepository(LoyaltyProject).findOneOrFail({
    where: { id: loyaltyTask.loyaltyProjectId },
  });
  const isProjectActive = new Date(loyaltyProject.startAt) < dateNow && dateNow < new Date(loyaltyProject.endAt);

  if (!isProjectActive)
    return new NotFoundError(NotFoundErrorKeys.NotFound, `loyaltyTask ${loyaltyTask.id} isn't active`);

  loyaltyTask.startAt = loyaltyTask.startAt || loyaltyProject.startAt;
  loyaltyTask.endAt = loyaltyTask.endAt || loyaltyProject.endAt;

  return new Date(loyaltyTask.startAt) < dateNow && dateNow < new Date(loyaltyTask.endAt);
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

export const enqueueMessage = async (investorId, loyaltyTaskId) => {
  const oauth = await twitterTokenModel.getByInvestorId(investorId as number);
  const loyaltyTask: any = await loyaltyTaskModel.getByLoyaltyTaskId(loyaltyTaskId);

  const completedTask = await taskProgressModel.getOneByConditionsWithRelations({
    investorId,
    loyaltyTaskId: loyaltyTask.id,
  });

  if (oauth && loyaltyTask) {
    const message: any = {
      investorId,
      taskId: loyaltyTaskId,
      tweetId: (completedTask?.json as TwitterTaskProgressBody | undefined)?.tweetId,
      unlimitedEndAt: loyaltyTask.endAt
        ? loyaltyTask.endAt
        : getAdditionalProgramEnd(loyaltyTask, loyaltyTask.body.additionalProgram),
      pointsForBaseTask: loyaltyTask.points,
      pointsPerLike: loyaltyTask.body.additionalProgram.pointsPerLike,
      pointsPerReTweet: loyaltyTask.body.additionalProgram.pointsPerReTweet,
      oauth: {
        oauthAccessToken: oauth.oauthAccessToken,
        oauthAccessTokenSecret: oauth.oauthAccessTokenSecret,
        results: {
          user_id: oauth.twitterId,
          screen_name: oauth.twitterUsername,
        },
      },
    };

    // dataDogLogger.info('enqueueMessage', { ...message, completedTask });
    await sendMessage(message, process.env.TWITTER_SERVICE_RABBITMQ_QUEUE_NAME);
    return true;
  } else {
    return false;
  }
};

export const getSubTaskOfQuestTask = async (loyaltyTaskId: number, subTaskId: number, investorId?: number) => {
  const loyaltyTask = await loyaltyTaskModel.getByLoyaltyTaskId(loyaltyTaskId);
  if (!loyaltyTask) throw new NotFoundError(NotFoundErrorKeys.NotFound, `loyaltyTask doesn't exist`);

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
