import * as correlator from 'correlation-id';
import { getRepository, In } from 'typeorm';

import { logger } from '../../../shared/logger';
import { LoyaltyProject, LoyaltyProjectProgress, Investor, LoyaltyTask, Suggestion } from '../../../db/entity';
import {
  AdditionalLoyaltyTaskBody,
  CompletedLoyaltyTask,
  CompletedLoyaltyTasks,
  LoyaltyTaskType,
  SuggestionStatus,
} from '../../../shared/types/interfaces/loyalty';
import { encryptData } from '../../../shared/crypto';
import { CompletedSuggestionLoyaltyTaskDto } from '../../types/dto/loyalty/CompletedSuggestionLoyaltyTaskDto';
import { startAdditionalProgram } from './additionalProgram/start';
import { loyaltyProjectProgressModel } from '../../../db/models/loyaltyProgramProgressModel';
import { calculateTaskOldAdditionalPoints } from './additionalProgram/updateProgress/helpers';

const log = logger(__filename);

const multipleDoneTasks = [LoyaltyTaskType.MultipleSuggestion];

export const updateLoyaltyProjectProgress = async (
  investor: Investor,
  loyaltyTask: LoyaltyTask,
  requestBody: any,
): Promise<LoyaltyProjectProgress> => {
  const $log = log.child({ traceId: correlator.getId(), method: 'updateLoyaltyProjectProgress' });
  $log.trace('updateLoyaltyProjectProgress');

  const loyaltyProjectProgress = await getLoyaltyProjectProgress(investor.id, loyaltyTask.loyaltyProjectId);

  if (!multipleDoneTasks.includes(loyaltyTask.type)) {
    const taskAlreadyInDone = isTaskAlreadyInDone(loyaltyProjectProgress.completedLoyaltyTasks, loyaltyTask.id);
    if (taskAlreadyInDone) return loyaltyProjectProgress;
  }

  const updatedLoyaltyProgress = await updatingLoyaltyProgress(
    investor,
    loyaltyProjectProgress,
    loyaltyTask,
    requestBody,
  );
  await getRepository(LoyaltyProjectProgress).save(updatedLoyaltyProgress);
  return updatedLoyaltyProgress;
};

export const transferOldLoyaltyProgress = async (oldInvestorId: number, newInvestorId: number) => {
  const oldLoyaltyProgresses = await loyaltyProjectProgressModel.getByInvestorId(oldInvestorId);

  oldLoyaltyProgresses.map(async (progress) => {
    const { updatedProgress } = await undoneActiveTasksWithAdditionalProgram(progress);
    updatedProgress.investorId = newInvestorId;
    await loyaltyProjectProgressModel.update(progress);
  });
};
export const unDoneUnlimitedLoyaltyProgress = async (oldInvestorId: number) => {
  const oldLoyaltyProgresses = await loyaltyProjectProgressModel.getByInvestorId(oldInvestorId);

  oldLoyaltyProgresses.map(async (progress) => {
    const { updatedProgress } = await undoneActiveTasksWithAdditionalProgram(progress);
    await loyaltyProjectProgressModel.update(updatedProgress);
  });
};

export const undoneActiveTasksWithAdditionalProgram = async (progress: LoyaltyProjectProgress) => {
  let isChanged = false;
  const progressWithTasksForUndone = progress.completedLoyaltyTasks.filter(
    (clt) => clt.body?.additionalProgram && new Date(clt.body.additionalProgram.additionalProgramEndAt) > new Date(),
  );

  if (progressWithTasksForUndone.length > 0) {
    isChanged = true;
    const pointsDiff = await calculateAdditionalProgramTaskPoints(progressWithTasksForUndone);
    progress.earnedPoints -= pointsDiff;

    progress.completedLoyaltyTasks = progress.completedLoyaltyTasks.filter(
      (clt) => !progressWithTasksForUndone.find((task) => task.loyaltyTaskId === clt.loyaltyTaskId),
    );
  }

  return { updatedProgress: progress, isChanged };
};

const calculateAdditionalProgramTaskPoints = async (progressForUndone: CompletedLoyaltyTask[]) => {
  let sum = 0;
  const tasksId = progressForUndone.map((taskProgress) => taskProgress.loyaltyTaskId);
  const tasks = await getRepository(LoyaltyTask).find({
    where: {
      id: In(tasksId),
    },
  });
  progressForUndone.forEach((taskProgress) => {
    if (
      taskProgress?.body &&
      (typeof taskProgress.body.additionalProgram?.likes === 'number' ||
        typeof taskProgress.body.additionalProgram?.reTweets === 'number')
    ) {
      const loyaltyTask = tasks.find((task) => task.id === taskProgress.loyaltyTaskId);
      if (!loyaltyTask) return;

      const taskBody = loyaltyTask.body as AdditionalLoyaltyTaskBody;
      if (!taskBody.additionalProgram) return;

      const totalEarned = calculateTaskOldAdditionalPoints(
        loyaltyTask.points,
        taskBody.additionalProgram,
        taskProgress,
      );
      sum += totalEarned;
      return;
    }

    sum += taskProgress.body.additionalProgram?.earnedPoints || 0;
  });

  return sum;
};

const isTaskAlreadyInDone = (completedLoyaltyTasks: CompletedLoyaltyTasks, loyaltyTaskId: number) =>
  completedLoyaltyTasks.find((clt) => clt.loyaltyTaskId === loyaltyTaskId);

const getLoyaltyProjectProgress = async (investorId: number, loyaltyProjectId: number) => {
  let loyaltyProjectProgress = await getRepository(LoyaltyProjectProgress).findOne({
    where: { investorId, loyaltyProjectId },
  });

  if (loyaltyProjectProgress) return loyaltyProjectProgress;

  loyaltyProjectProgress = new LoyaltyProjectProgress();

  const loyaltyProject = await getRepository(LoyaltyProject).findOneOrFail({
    where: { id: loyaltyProjectId },
  });

  loyaltyProjectProgress.earnedPoints = 0;
  loyaltyProjectProgress.completedLoyaltyTasks = [];
  loyaltyProjectProgress.investorId = investorId;
  loyaltyProjectProgress.loyaltyProject = loyaltyProject;

  loyaltyProjectProgress = await getRepository(LoyaltyProjectProgress).save(loyaltyProjectProgress);

  return loyaltyProjectProgress;
};

const updatingLoyaltyProgress = async (
  investor: Investor,
  loyaltyProjectProgress: LoyaltyProjectProgress,
  loyaltyTask: LoyaltyTask,
  requestBody: any,
) => {
  const completedTask: CompletedLoyaltyTask = {
    loyaltyTaskId: loyaltyTask.id,
    completedAt: new Date(),
    body: {},
  };

  loyaltyProjectProgress.earnedPoints += loyaltyTask.points;

  if (LoyaltyTaskType.MultipleSuggestion === loyaltyTask.type) {
    let newRecord = false;
    let multiCompletedTask = loyaltyProjectProgress.completedLoyaltyTasks.find(
      (clt) => clt.loyaltyTaskId === loyaltyTask.id,
    );
    if (!multiCompletedTask) {
      multiCompletedTask = completedTask;
      newRecord = true;
    }
    await multipleSuggestionHandler(investor, requestBody, loyaltyProjectProgress, loyaltyTask);
    if (newRecord) loyaltyProjectProgress.completedLoyaltyTasks.push(completedTask);
    return loyaltyProjectProgress;
  }

  switch (loyaltyTask.type) {
    case LoyaltyTaskType.Fulfilled:
      completedTask.body.answer = requestBody.answer;
      break;
    case LoyaltyTaskType.Email:
      await emailHandler(investor, requestBody, loyaltyProjectProgress, loyaltyTask);
      break;
    case LoyaltyTaskType.Suggestion:
      await suggestionHandler(investor, requestBody, loyaltyProjectProgress, loyaltyTask);
      break;
    case LoyaltyTaskType.MentionTwitter:
    case LoyaltyTaskType.ReTweetQuoteTwitter:
      if ('additionalProgram' in loyaltyTask.body && loyaltyTask.body.additionalProgram) {
        completedTask.body.additionalProgram = await startAdditionalProgram(
          loyaltyTask,
          loyaltyTask.body.additionalProgram,
          investor.id,
          loyaltyProjectProgress.id,
        );
      }
      break;
  }

  loyaltyProjectProgress.completedLoyaltyTasks.push(completedTask);
  return loyaltyProjectProgress;
};

const emailHandler = async (
  investor: Investor,
  requestBody: CompletedSuggestionLoyaltyTaskDto,
  loyaltyProjectProgress: LoyaltyProjectProgress,
  loyaltyTask: LoyaltyTask,
) => {
  await getRepository(Suggestion).save({
    email: requestBody.email,
    description: 'emailLoyaltyTask',
    investor,
    loyaltyTask,
    loyaltyProjectProgress,
  });
  return encryptData(requestBody.email);
};

const suggestionHandler = async (
  investor: Investor,
  requestBody: CompletedSuggestionLoyaltyTaskDto,
  loyaltyProjectProgress: LoyaltyProjectProgress,
  loyaltyTask: LoyaltyTask,
) => {
  await getRepository(Suggestion).save({
    email: requestBody.email,
    description: requestBody.description,
    investor,
    loyaltyTask,
    loyaltyProjectProgress,
  });
  return {
    email: encryptData(requestBody.email),
    description: requestBody.description,
  };
};

const multipleSuggestionHandler = async (
  investor: Investor,
  requestBody: CompletedSuggestionLoyaltyTaskDto,
  loyaltyProjectProgress: LoyaltyProjectProgress,
  loyaltyTask: LoyaltyTask,
) => {
  return getRepository(Suggestion).save({
    email: requestBody.email,
    description: requestBody.description,
    status: SuggestionStatus.OnReview,
    investor,
    loyaltyTask,
    loyaltyProjectProgress,
  });
};
