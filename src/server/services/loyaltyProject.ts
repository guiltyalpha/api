import { getRepository } from 'typeorm';
import { logger } from '../../shared/logger';
import * as correlator from 'correlation-id';

import { LoyaltyProject, Investor, LoyaltyProjectProgress } from '../../db/entity';
import { GetLoyaltyProjects } from '../../shared/interfaces';
const log = logger(__filename);

export const getLoyaltyProjects = async (wallet: Investor['wallet']): Promise<GetLoyaltyProjects> => {
  const $log = log.child({ traceId: correlator.getId(), method: 'getLoyaltyProjects' });
  $log.trace('getLoyaltyProjects');
  // const loyaltyProjects = await getRepository(LoyaltyProject).find({ relations: ['loyaltyProjectProgresses'] });
  const loyaltyProjects = await getRepository(LoyaltyProject).find({
    select: ['linkTitle', 'shortDescription', 'projectName', 'avatar', 'previewImage', 'startAt', 'endAt'],
  });

  const investor = await getRepository(Investor).findOne({ where: { wallet } });

  const response: GetLoyaltyProjects = {
    participated: [],
    all: [],
  };

  loyaltyProjects.forEach((p) => {
    if (investor) {
      const participatedProject = investor.loyaltyProjectProgresses.find((lpp) => lpp.loyaltyProjectId === p.id);
      if (participatedProject) {
        response.participated.push(p);
      }
    } else {
      response.all.push(p);
    }
  });
  return response;
};

export const getLoyaltyProject = async (
  linkTitle: LoyaltyProject['linkTitle'],
  wallet: Investor['wallet'] | undefined,
): Promise<LoyaltyProject[]> => {
  const $log = log.child({ traceId: correlator.getId(), method: 'getLoyaltyProject' });
  $log.trace({ props: { linkTitle } }, 'getLoyaltyProject');
  const investor = await getRepository(Investor).findOne({ where: { wallet } });
  // const loyaltyProjects = await getRepository(LoyaltyProject).find({ where: { linkTitle}, relations: ['loyaltyTasks'] });
  const loyaltyProject = await getRepository(LoyaltyProject).findOneOrFail({
    // select: [ 'cookie_ag', 'ip_address', 'lang', 'timezone', 'country', 'user_agent'],
    where: { linkTitle },
  });

  const responce = {
    loyaltyProject,
  };

  if (investor) {
    const loyaltyProjectProgress = await getRepository(LoyaltyProjectProgress).findOne({
      where: { investorId: investor.id, loyaltyProjectId: loyaltyProject.id },
    });
    if (loyaltyProjectProgress) {
    }
  }

  return responce;
};
