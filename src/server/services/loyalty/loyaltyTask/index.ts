import { getRepository } from 'typeorm';
import { logger } from '../../logger';
import { taskProgressModel, twitterTokenModel } from '../../../../db/models';
import { loyaltyTaskModel } from '../../../../db/models/loyaltyTaskModel';

import { Investor, LoyaltyProject, LoyaltyTask, TaskProgress } from '../../../../db/entity';
import { isTaskCompleted } from './loyaltyTaskTypes';
import { getStatusOfSubTask, loyaltyTaskBodyMapper } from './loyaltyTaskBody';
import { getLocalization } from '../../localization';
import { sendMessage } from '../../../../db/helpers/rabbitmq';
import { validateTaskProgress } from '../taskProgress/taskProgress';
import { getAdditionalProgramEnd } from './unlimitedFeature';
import { DailyTaskBody } from '../../../../db/types/interfaces/loyalty/tasks';
import { DailyTaskProgressBody } from '../../../../db/types/interfaces/taskProgress/dailyTask.types';
import { TwitterTaskProgressBody } from '../../../../db/types/interfaces/taskProgress/twitterUnlimited.types';
import { isTaskAlreadyInDone } from '../questProgress/isTaskAlreadyInDone';
import { scoringTask } from '../questProgress/scoringTask';
import { NotFoundError, NotFoundErrorKeys } from '../../../errors/NotFoundError';
import { isJoinTelegramLoyaltyTask } from './loyaltyTaskTypes/joinTelegramLoyaltyTask';
import { LoyaltyTaskType } from '../../../../db/types/interfaces/loyalty';
import { Logger } from '../../../helpers';
import { isJoinDiscordLoyaltyTask } from './loyaltyTaskTypes/joinDiscordLoyaltyTask';
const dataDogLogger = new Logger();

const $log = logger(__filename);

export const completeLoyaltyTask = async (investorId: number, loyaltyTaskId: number, requestBody, language) => {
  const investor = await getRepository(Investor).findOneOrFail(investorId);

  const result = {
    status: false,
    body: {},
  };

  const loyaltyTask = await getLoyaltyTask(loyaltyTaskId);
  if (!loyaltyTask) {
    $log.error(`can't find loyaltyTask ${loyaltyTaskId}`);
    return result;
  }

  const taskActive = await isTaskActive(loyaltyTask);
  if (!taskActive) {
    $log.error(`loyaltyTask ${loyaltyTaskId} isn't active`);
    return result;
  }

  const taskAlreadyInDone = await isTaskAlreadyInDone({
    investorId: investor.id,
    loyaltyTask,
    requestBody,
  });
  if (taskAlreadyInDone) {
    $log.error(`loyaltyTask ${loyaltyTaskId} is already done`);
    return result;
  }

  let error: any = null;

  try {
    result.status = await isTaskCompleted(investor.id, loyaltyTask, requestBody);
  } catch (e) {
    error = e.message;
    $log.error(`error while completing loyaltyTask ${loyaltyTaskId}: ${error}`);
    throw e;
  }

  if (result.status) {
    try {
      const taskProgress = await scoringTask(investorId, loyaltyTask, requestBody);
      const { isValid, body } = await validateTaskProgress(taskProgress, loyaltyTask, requestBody);
      if (!isValid && body) {
        result.body = body;
      } else {
        result.body = await getTasksBody(loyaltyTask, investor.id, taskProgress, language);
        if (result.body && result.body['webhookDetails']) {
          delete result.body['webhookDetails'];
        }
      }

      if (loyaltyTask.type == 'reTweetQuoteTwitter' || loyaltyTask.type == 'mentionTwitter') {
        await enqueueMessage(investorId, loyaltyTaskId);
      }
    } catch (e) {
      error = e;
      $log.error(
        `error while calling ${
          loyaltyTask.type == 'daily' ? 'saveTaskProgress' : 'saveQuestProgress'
        } for loyaltyTask  ${loyaltyTaskId}: ${error}`,
      );
    }
  } else {
    await taskProgressModel.deleteByConditions({ investorId: investorId, loyaltyTaskId: loyaltyTask.id });
  }

  if (error) result.body = error;
  return result;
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

  if (!isProjectActive) return false;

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

export const checkIsCompletedOrResetTelegramAndDiscordTasks = async () => {
  const taskProgresses: TaskProgress[] = await taskProgressModel.findAll();

  for (const taskProgress of taskProgresses) {
    const currDate = new Date();
    const endAtDate = new Date(taskProgress.loyaltyProject.endAt);
    const diffInMillis = Math.abs(endAtDate.getTime() - currDate.getTime());

    if (diffInMillis <= 3600000 && diffInMillis >= 0 && taskProgress.loyaltyTask.type == LoyaltyTaskType.JoinTelegram) {
      const status = await isJoinTelegramLoyaltyTask(taskProgress.investorId, taskProgress.loyaltyTask);
      if (!status) {
        taskProgress.earnedPoints = 0;
        taskProgressModel.save([taskProgress]);
        dataDogLogger.info(`cronjob-telegram-points-set-to-0 taskProgress: ${taskProgress.id}`);
      }
    }

    if (diffInMillis <= 3600000 && diffInMillis >= 0 && taskProgress.loyaltyTask.type == LoyaltyTaskType.JoinDiscord) {
      const status = await isJoinDiscordLoyaltyTask(taskProgress.investorId, taskProgress.loyaltyTask);
      if (!status) {
        taskProgress.earnedPoints = 0;
        taskProgressModel.save([taskProgress]);
        dataDogLogger.info(`cronjob-discord-points-set-to-0 taskProgress: ${taskProgress.id}`);
      }
    }
  }
};
