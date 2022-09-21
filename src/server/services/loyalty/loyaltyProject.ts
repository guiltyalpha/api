import { getRepository } from 'typeorm';
import { logger } from '../../../shared/logger';
import * as correlator from 'correlation-id';
import { generateS3Path } from '../generateS3Path';

import { LoyaltyProject, Investor, LoyaltyProjectProgress } from '../../../db/entity';

import { getTasksBody } from './loyaltyTask';

import { GetLoyaltyProjects, GetLoyaltyProject, LoyaltyTask } from '../../../shared/interfaces';
import { getConfig } from '../../config';
const log = logger(__filename);

const { S3_BUCKET } = getConfig();

export const getLoyaltyProjects = async (wallet: Investor['wallet']): Promise<GetLoyaltyProjects> => {
  const $log = log.child({ traceId: correlator.getId(), method: 'getLoyaltyProjects' });
  $log.trace('getLoyaltyProjects');

  const loyaltyProjects = await getRepository(LoyaltyProject)
    .createQueryBuilder('loyaltyProject')
    .leftJoinAndSelect('loyaltyProject.loyaltyProjectProgresses', 'loyaltyProjectProgresses')
    .leftJoinAndSelect('loyaltyProject.loyaltyTasks', 'loyaltyTasks')
    .getMany();

  const investor = await getRepository(Investor)
    .createQueryBuilder('investor')
    .where('investor.wallet = :wallet', { wallet })
    .leftJoinAndSelect('investor.loyaltyProjectProgresses', 'loyaltyProjectProgresses')
    .leftJoinAndSelect('loyaltyProjectProgresses.loyaltyTasks', 'loyaltyTasks')
    .getOne();
  const response: GetLoyaltyProjects = {
    participated: [],
    all: [],
  };

  loyaltyProjects.forEach((p) => {
    const dashboardProject = {
      id: p.id,
      bucket: S3_BUCKET,
      previewImage: generateS3Path(p.previewImage),
      projectName: p.projectName,
      shortDescription: p.shortDescription,
      projectDescription: p.projectDescription,
      backgroundImage: p.backgroundImage ? generateS3Path(p.backgroundImage) : null,
      avatar: p.avatar ? generateS3Path(p.avatar) : null,
      media: p.media,
      startAt: p.startAt,
      endAt: p.endAt,
      linkTitle: p.linkTitle,
      taskTypes: getTasksTypes(p.loyaltyTasks),
      tasks: {
        total: p.loyaltyTasks?.length || 0,
        done: 0,
      },
      points: {
        total: calculateTotalPoins(p.loyaltyTasks),
        earned: 0,
      },
    };

    let participatedProject;
    if (investor && investor.loyaltyProjectProgresses) {
      participatedProject = investor.loyaltyProjectProgresses.find((lpp) => lpp.loyaltyProjectId === p.id);
    }
    if (participatedProject) {
      dashboardProject.tasks.done = participatedProject?.loyaltyTasks ? participatedProject.loyaltyTasks.length : 0;
      dashboardProject.points.earned = participatedProject?.earnedPoints ? participatedProject.earnedPoints : 0;
      response.participated.push(dashboardProject);
    } else {
      response.all.push(dashboardProject);
    }
  });
  return response;
};

export const getLoyaltyProject = async (
  linkTitle: LoyaltyProject['linkTitle'],
  wallet: Investor['wallet'] | undefined,
) => {
  const $log = log.child({ traceId: correlator.getId(), method: 'getLoyaltyProject' });
  $log.trace({ props: { linkTitle } }, 'getLoyaltyProject');

  try {
    const investor = await getRepository(Investor).findOne({ where: { wallet } });
    const loyaltyProject = await getRepository(LoyaltyProject).findOneOrFail({
      where: { linkTitle },
      relations: ['loyaltyTasks'],
    });

    const response: GetLoyaltyProject = {
      id: loyaltyProject.id,
      bucket: S3_BUCKET,
      previewImage: generateS3Path(loyaltyProject.previewImage),
      projectName: loyaltyProject.projectName,
      shortDescription: loyaltyProject.shortDescription,
      startAt: loyaltyProject.startAt,
      endAt: loyaltyProject.endAt,
      projectDescription: loyaltyProject.projectDescription,
      backgroundImage: loyaltyProject.backgroundImage ? generateS3Path(loyaltyProject.backgroundImage) : null,
      linkTitle: loyaltyProject.linkTitle,
      avatar: loyaltyProject.avatar ? generateS3Path(loyaltyProject.avatar) : null,
      media: loyaltyProject.media,
      loyaltyTasks: [],
      taskTypes: getTasksTypes(loyaltyProject.loyaltyTasks),
      tasks: {
        total: loyaltyProject.loyaltyTasks?.length || 0,
        done: 0,
      },
      points: {
        total: calculateTotalPoins(loyaltyProject.loyaltyTasks),
        earned: 0,
      },
    };
    let doneTasks: number[];
    let investorId;
    if (investor) {
      investorId = investor.id;
      const loyaltyProjectProgress = await getRepository(LoyaltyProjectProgress).findOne({
        where: { investorId: investor.id, loyaltyProjectId: loyaltyProject.id },
        relations: ['loyaltyTasks'],
      });

      if (loyaltyProjectProgress) {
        response.tasks.done = loyaltyProjectProgress?.completedLoyaltyTasks
          ? loyaltyProjectProgress.completedLoyaltyTasks.length
          : 0;
        response.points.earned = loyaltyProjectProgress?.earnedPoints ? loyaltyProjectProgress.earnedPoints : 0;
        doneTasks = loyaltyProjectProgress.completedLoyaltyTasks.map((clt) => {
          return clt.loyaltyTaskId;
        });
      }
    }

    loyaltyProject.loyaltyTasks?.forEach((task) => {
      const respTask = {
        id: task.id,
        title: task.title,
        points: task.points,
        startAt: task.startAt,
        endAt: task.endAt,
        type: task.type,
        body: getTasksBody(task, investorId),
        status: getStatus(task, doneTasks),
      };
      response.loyaltyTasks?.push(respTask);
    });

    return response;
  } catch (e) {
    console.log(e.message);
    return null;
  }
};

function calculateTotalPoins(tasks: LoyaltyTask[] | undefined) {
  let sum = 0;
  if (tasks) {
    for (let index = 0; index < tasks.length; index++) {
      sum += tasks[index].points;
    }
  }
  return sum;
}

function getStatus(task: LoyaltyTask, doneTasks) {
  let status = 'active';
  if (doneTasks && doneTasks.includes(task.id)) {
    status = 'done';
  } else {
    const dateNow = new Date();
    if (task.startAt && task.endAt) {
      if (dateNow > new Date(task.endAt)) status = 'expired';
    }
  }
  return status;
}

function getTasksTypes(tasks: LoyaltyTask[] | undefined) {
  let types;
  if (tasks) {
    types = [...new Set(tasks.map((item) => item.type))];
  }
  return types || [];
}
