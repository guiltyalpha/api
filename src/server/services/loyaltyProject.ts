import { getRepository } from 'typeorm';
import { logger } from '../../shared/logger';
import * as correlator from 'correlation-id';

import { LoyaltyProject, Investor, LoyaltyProjectProgress } from '../../db/entity';
import { GetLoyaltyProjects } from '../../shared/interfaces';
const log = logger(__filename);

export const getLoyaltyProjects = async (investor_id: Investor['id']): Promise<GetLoyaltyProjects> => {
  const $log = log.child({ traceId: correlator.getId(), method: 'getLoyaltyProjects' });
  $log.trace('getLoyaltyProjects');
  // const loyaltyProjects = await getRepository(LoyaltyProject).find({ relations: ['loyaltyProjectProgresses'] });
  const loyaltyProjects = await getRepository(LoyaltyProject).find({
    select: ['linkTitle', 'shortDescription', 'projectName', 'avatar', 'previewImage', 'startAt', 'endAt'],
  });
  return responseLoyaltyProjects(loyaltyProjects, investor_id);
};

const responseLoyaltyProjects = (loyaltyProjects: LoyaltyProject[], investor_id: Investor['id']) => {
  const response: GetLoyaltyProjects = {
    participated: [],
    all: [],
  };
  const dateNow = new Date();
  loyaltyProjects.forEach((p) => {
    if (investor_id && p) {
      const participatedProject = p.loyaltyProjectProgresses.find((lpp) => lpp.investor_id === investor_id);
    } else {
      response.all.push(p);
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
  const loyaltyProject = await getRepository(LoyaltyProject).findOneOrFail({
    select: ['id', 'cookie_ag', 'ip_address', 'lang', 'timezone', 'country', 'user_agent'],
    where: { linkTitle },
  });

  const loyaltyProjectProgress = await getRepository(LoyaltyProjectProgress).findOne({
    where: { investor_id, loyaltyProject_id: loyaltyProject.id },
  });

  const responce = {
    loyaltyProject,
  };

  if (loyaltyProjectProgress) {
  }

  return responce;
};
