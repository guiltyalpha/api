import * as correlator from 'correlation-id';

import { getRepository } from 'typeorm';
import { logger } from '../../shared/logger';
import { LoyaltyProject, LoyaltyProjectProgress, Investor, LoyaltyTask } from '../../db/entity';
import e from 'express';

const log = logger(__filename);

export const updateLoyaltyProjectProgess = async (
  investor_wallet: Investor['wallet'],
  loyaltyProject_id: LoyaltyProject['id'],
  loyalty_tasks_id: LoyaltyTask['id'],
) => {
  const $log = log.child({ traceId: correlator.getId(), method: 'updateLoyaltyProjectProgess' });
  $log.trace('updateLoyaltyProjectProgess');

  const investor = await getRepository(Investor).findOneOrFail({ where: { wallet: investor_wallet } });
  const loyaltyTask = await getRepository(LoyaltyTask).findOneOrFail({ where: { id: loyalty_tasks_id } });
  let loyaltyProjectProgress = await getRepository(LoyaltyProjectProgress).findOne({
    where: { investorId: investor.id, loyaltyProjectId: loyaltyProject_id },
    relations: ['loyaltyTasks'],
  });

  let alredyInDone;
  if (!loyaltyProjectProgress) {
    loyaltyProjectProgress = new LoyaltyProjectProgress();
    const loyaltyProject = await getRepository(LoyaltyProject).findOneOrFail({ where: { id: loyaltyProject_id } });
    loyaltyProjectProgress.earnedPoints = 0;
    loyaltyProjectProgress.loyaltyTasks = [];
    loyaltyProjectProgress.investor = investor;
    loyaltyProjectProgress.loyaltyProject = loyaltyProject;
  } else {
    alredyInDone = loyaltyProjectProgress.loyaltyTasks.find((lt) => {
      if (lt.id === loyaltyTask?.id) return true;
    });
  }

  if (!alredyInDone) {
    loyaltyProjectProgress.earnedPoints += loyaltyTask.points;
    loyaltyProjectProgress.loyaltyTasks.push(loyaltyTask);

    await getRepository(LoyaltyProjectProgress).save(loyaltyProjectProgress);
  }

  return loyaltyProjectProgress;
};
