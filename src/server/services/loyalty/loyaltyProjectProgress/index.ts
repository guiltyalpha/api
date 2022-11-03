import * as correlator from 'correlation-id';
import { getRepository } from 'typeorm';

import { logger } from '../../../../shared/logger';
import { LoyaltyProject, LoyaltyProjectProgress, Investor, LoyaltyTask } from '../../../../db/entity';
import { CompletedLoyaltyTask, CompletedLoyaltyTasks, LoyaltyTaskType } from '../../../../shared/interfaces/loyalty';
import { encryptData } from '../../../../shared/crypto';
import { startAdditionalProgram } from '../additionalProgram';
import { calculateTaskAdditionalPoints } from '../additionalProgram/updateProgress';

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

  const updatedLoyaltyProgress = await updatingLoyaltyProgress(loyaltyProjectProgress, loyaltyTask, requestBody);
  await getRepository(LoyaltyProjectProgress).save(updatedLoyaltyProgress);
  return updatedLoyaltyProgress;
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

  return loyaltyProjectProgress;
};

const updatingLoyaltyProgress = async (
  loyaltyProjectProgress: LoyaltyProjectProgress,
  loyaltyTask: LoyaltyTask,
  requestBody,
) => {
  const completedTask: CompletedLoyaltyTask = {
    loyaltyTaskId: loyaltyTask.id,
    completedAt: new Date(),
    body: {},
  };

  completedTask.body = requestBody.email ? { ...requestBody, email: encryptData(requestBody.email) } : requestBody;

  loyaltyProjectProgress.earnedPoints += loyaltyTask.points;

  if ('additionalProgram' in loyaltyTask.body && loyaltyTask.body.additionalProgram) {
    completedTask.body.additionalProgram = await startAdditionalProgram(
      loyaltyTask,
      loyaltyTask.body.additionalProgram,
      loyaltyProjectProgress.investor.wallet,
    );
    if (completedTask.body.additionalProgram.likes || completedTask.body.additionalProgram.reTweets) {
      const points = calculateTaskAdditionalPoints(
        loyaltyTask.points,
        loyaltyTask.body.additionalProgram,
        completedTask.body.additionalProgram,
      );
      const diff = points - loyaltyTask.points;
      loyaltyProjectProgress.earnedPoints += diff;
    }
  }

  loyaltyProjectProgress.completedLoyaltyTasks.push(completedTask);
  return loyaltyProjectProgress;
};
