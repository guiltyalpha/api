import { getRepository } from 'typeorm';
import { logger } from '../../../shared/logger';
import * as correlator from 'correlation-id';

import { LoyaltyProject, Investor, LoyaltyProjectProgress } from '../../../db/entity';
import { GetLoyaltyProjects, GetLoyaltyProject } from '../../../shared/interfaces';
import { Body } from 'tsoa';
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
): Promise<GetLoyaltyProject> => {
  const $log = log.child({ traceId: correlator.getId(), method: 'getLoyaltyProject' });
  $log.trace({ props: { linkTitle } }, 'getLoyaltyProject');

  const investor = await getRepository(Investor).findOne({ where: { wallet } });
  const loyaltyProject = await getRepository(LoyaltyProject).findOneOrFail({
    where: { linkTitle },
    relations: ['loyaltyTasks'],
  });

  const response: GetLoyaltyProject = {
    previewImage: loyaltyProject.previewImage,
    projectName: loyaltyProject.projectName,
    shortDescription: loyaltyProject.shortDescription,
    startAt: new Date(loyaltyProject.startAt).getTime(),
    endAt: new Date(loyaltyProject.endAt).getTime(),
    linkTitle: loyaltyProject.linkTitle,
    loyaltyTasks: [],
  };
  let doneTasks: number[];
  if (investor) {
    const loyaltyProjectProgress = await getRepository(LoyaltyProjectProgress).findOne({
      where: { investorId: investor.id, loyaltyProjectId: loyaltyProject.id },
      relations: ['loyaltyTasks'],
    });

    if (loyaltyProjectProgress) {
      doneTasks = loyaltyProjectProgress.loyaltyTasks.map((lt) => {
        return lt.id;
      });
    }
  }

  loyaltyProject.loyaltyTasks?.forEach((task) => {
    const respTask = {
      id: task.id,
      title: task.title,
      points: task.points,
      startAt: task.startAt ? new Date(task.startAt).getTime() : null,
      endAt: task.endAt ? new Date(task.endAt).getTime() : null,
      type: task.type,
      body: task.body,
      status: 'active',
    };
    if (doneTasks && doneTasks.includes(task.id)) {
      respTask.status = 'done';
    }
    response.loyaltyTasks?.push(respTask);
  });

  return response;
};
