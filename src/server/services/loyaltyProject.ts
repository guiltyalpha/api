import { getRepository } from 'typeorm';
import { logger } from '../../shared/logger';
import * as correlator from 'correlation-id';

import { LoyaltyProject } from '../../db/entity';
import { GetLoyaltyProjects } from '../../shared/interfaces';
const log = logger(__filename);

export const getLoyaltyProjects = async (investor_id): Promise<GetLoyaltyProjects> => {
  const $log = log.child({ traceId: correlator.getId(), method: 'getLoyaltyProjects' });
  $log.trace('getLoyaltyProjects');
  // const loyaltyProjects = await getRepository(LoyaltyProject).find({ relations: ['loyaltyProjectProgresses'] });
  const loyaltyProjects = await getRepository(LoyaltyProject).find();
  return responseLoyaltyProjects(loyaltyProjects, investor_id);
};

const responseLoyaltyProjects = (loyaltyProjects: LoyaltyProject[], investor_id: string | null) => {
  const response: GetLoyaltyProjects = {
    participated: [],
    active: [],
    past: [],
  };
  const dateNow = new Date();
  loyaltyProjects.forEach((p) => {
    if (p.endAt < dateNow) {
      response.past.push(p);
      // } else if (investor_id && p) {
      //   const participatedProject = p.loyaltyProjectProgresses.find(lpp => lpp.investor_id === investor_id);;
    } else {
      response.active.push(p);
    }
  });
  return response;
};

export const getLoyaltyProject = async (
  linkTitle: LoyaltyProject['linkTitle'],
  investor_id: string | null,
): Promise<LoyaltyProject[]> => {
  const $log = log.child({ traceId: correlator.getId(), method: 'getLoyaltyProject' });
  $log.trace({ props: { linkTitle } }, 'getLoyaltyProject');

  // const loyaltyProjects = await getRepository(LoyaltyProject).find({ where: { linkTitle}, relations: ['loyaltyTasks'] });
  const loyaltyProjects = await getRepository(LoyaltyProject).find({ where: { linkTitle } });
  return loyaltyProjects;
};
