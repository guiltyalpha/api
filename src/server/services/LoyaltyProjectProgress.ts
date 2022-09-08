import * as correlator from 'correlation-id';

import { getRepository } from 'typeorm';
import { logger } from '../../shared/logger';
import { LoyaltyProject, LoyaltyProjectProgress, Investor } from '../../db/entity';

const log = logger(__filename);

export const updateLoyaltyProjectProgess = async (
  investor_id: Investor['id'],
  loyaltyProject_id: LoyaltyProject['id'],
  loyalty_tasks_id: string,
) => {
  const $log = log.child({ traceId: correlator.getId(), method: 'updateLoyaltyProjectProgess' });
  $log.trace('updateLoyaltyProjectProgess');

  let loyaltyProjectProgress = await getRepository(LoyaltyProjectProgress).findOne({
    where: { investor_id, loyaltyProject_id },
  });
  if (!loyaltyProjectProgress) {
    loyaltyProjectProgress = new LoyaltyProjectProgress();
    const loyaltyProject = await getRepository(LoyaltyProject).findOneOrFail({ where: { id: loyaltyProject_id } });
    const investor = await getRepository(Investor).findOneOrFail({ where: { id: investor_id } });
    loyaltyProjectProgress.investor = investor;
    loyaltyProjectProgress.loyaltyProject = loyaltyProject;
  }
  //   const loyaltyTask = await getRepository(LoyaltyTask).findOneOrFail({ where: { id: loyalty_tasks_id } });
  //   loyaltyProjectProgress.earnedPoints += loyaltyTask.points;
  //   loyaltyProjectProgress.loyaltyTasks.push(loyaltyTask);

  const updatedProgress = await getRepository(LoyaltyProjectProgress).save(loyaltyProjectProgress);
  return updatedProgress;
};
