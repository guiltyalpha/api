import { email } from './../../routes/email';
import * as correlator from 'correlation-id';
import { getRepository } from 'typeorm';

import { logger } from '../../../shared/logger';
import { LoyaltyProject, LoyaltyProjectProgress, Investor, LoyaltyTask } from '../../../db/entity';
import { CompletedLoyaltyTask, CompletedLoyaltyTasks, LoyaltyTaskType } from '../../../shared/interfaces/loyalty';
import { decryptData, encryptData } from '../../../shared/crypto';

const log = logger(__filename);

export const updateLoyaltyProjectProgress = async (
  investor: Investor,
  loyaltyTaskId: LoyaltyTask['id'],
  completedLoyaltyTaskBody?: any,
): Promise<CompletedLoyaltyTask> => {
  const $log = log.child({ traceId: correlator.getId(), method: 'updateLoyaltyProjectProgress' });
  $log.trace('updateLoyaltyProjectProgress');

  const loyaltyTask = await getRepository(LoyaltyTask).findOneOrFail({ where: { id: loyaltyTaskId } });
  const loyaltyProjectProgress = await getLoyaltyProjectProgress(investor.id, loyaltyTask.loyaltyProjectId);

  const taskAlreadyInDone = isTaskAlreadyInDone(loyaltyProjectProgress.completedLoyaltyTasks, loyaltyTask.id);

  if (taskAlreadyInDone) return taskAlreadyInDone;

  const completedTask: CompletedLoyaltyTask = {
    loyaltyTaskId: loyaltyTask.id,
    completedAt: new Date(),
  };

  if (isTaskWithSavingBody(loyaltyTask.type) && completedLoyaltyTaskBody) {
    completedTask.body = mappingSavingBody(loyaltyTask.type, completedLoyaltyTaskBody);
  }

  loyaltyProjectProgress.earnedPoints += loyaltyTask.points;
  loyaltyProjectProgress.completedLoyaltyTasks.push(completedTask);

  await getRepository(LoyaltyProjectProgress).save(loyaltyProjectProgress);

  if ([LoyaltyTaskType.Suggestion, LoyaltyTaskType.Email].includes(loyaltyTask.type))
    completedTask.body.email = decryptData(completedTask.body.email);

  return completedTask;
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

const isTaskWithSavingBody = (taskType: LoyaltyTaskType) =>
  [LoyaltyTaskType.Fulfilled, LoyaltyTaskType.ReferralLink, LoyaltyTaskType.Suggestion, LoyaltyTaskType.Email].includes(
    taskType,
  );

const mappingSavingBody = (taskType: LoyaltyTaskType, body) => {
  if ([LoyaltyTaskType.Suggestion, LoyaltyTaskType.Email].includes(taskType))
    return {
      ...body,
      email: encryptData(body.email),
    };

  return body;
};
