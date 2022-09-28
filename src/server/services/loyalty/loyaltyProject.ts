import { getRepository } from 'typeorm';
import { logger } from '../../../shared/logger';
import * as correlator from 'correlation-id';
import { generateS3Path } from '../generateS3Path';

import { LoyaltyProject, Investor, LoyaltyProjectProgress } from '../../../db/entity';

import { getActiveLoyaltyTask, getTasksBody } from './loyaltyTask';

import {
  GetLoyaltyProjects,
  GetLoyaltyProject,
  LoyaltyTask,
  LoyaltyTaskStatus,
  CommonLoyaltyTaskType,
} from '../../../shared/interfaces';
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
    .getOne();

  const response: GetLoyaltyProjects = {
    participated: [],
    all: [],
    taskTypes: [],
  };

  loyaltyProjects.forEach((loyaltyProject) => {
    // hide tasks with startAt < NOW
    const actualLoyaltyTasks = loyaltyProject.loyaltyTasks ? getActiveLoyaltyTask(loyaltyProject.loyaltyTasks) : [];

    const taskTypes = getTasksTypes(actualLoyaltyTasks);
    response.taskTypes = [...new Set([...response.taskTypes, ...taskTypes])];

    const dashboardProject = {
      id: loyaltyProject.id,
      bucket: S3_BUCKET,
      previewImage: generateS3Path(loyaltyProject.previewImage),
      projectName: loyaltyProject.projectName,
      shortDescription: loyaltyProject.shortDescription,
      projectDescription: loyaltyProject.projectDescription,
      backgroundImage: loyaltyProject.backgroundImage ? generateS3Path(loyaltyProject.backgroundImage) : null,
      avatar: loyaltyProject.avatar ? generateS3Path(loyaltyProject.avatar) : null,
      media: loyaltyProject.media,
      startAt: loyaltyProject.startAt,
      endAt: loyaltyProject.endAt,
      linkTitle: loyaltyProject.linkTitle,
      taskTypes,
      tasks: {
        total: actualLoyaltyTasks.length,
        done: 0,
      },
      points: {
        total: calculateTotalPoints(loyaltyProject, actualLoyaltyTasks),
        available: calculateAvailablePoints(loyaltyProject, actualLoyaltyTasks),
        earned: 0,
      },
    };

    let participatedProject;
    if (investor && investor.loyaltyProjectProgresses) {
      participatedProject = investor.loyaltyProjectProgresses.find((lpp) => lpp.loyaltyProjectId === loyaltyProject.id);
    }
    if (participatedProject) {
      dashboardProject.tasks.done = participatedProject?.completedLoyaltyTasks
        ? participatedProject.completedLoyaltyTasks.length
        : 0;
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

    // hide tasks with startAt < NOW
    const actualLoyaltyTasks = loyaltyProject.loyaltyTasks ? getActiveLoyaltyTask(loyaltyProject.loyaltyTasks) : [];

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
      taskTypes: getTasksTypes(actualLoyaltyTasks),
      tasks: {
        total: actualLoyaltyTasks.length,
        done: 0,
      },
      points: {
        total: calculateTotalPoints(loyaltyProject, actualLoyaltyTasks),
        earned: 0,
      },
    };
    let doneTaskIds: number[];
    let loyaltyProjectProgress: LoyaltyProjectProgress | undefined;
    if (investor) {
      loyaltyProjectProgress = await getRepository(LoyaltyProjectProgress).findOne({
        where: { investorId: investor.id, loyaltyProjectId: loyaltyProject.id },
      });

      if (loyaltyProjectProgress) {
        response.tasks.done = loyaltyProjectProgress?.completedLoyaltyTasks
          ? loyaltyProjectProgress.completedLoyaltyTasks.length
          : 0;
        response.points.earned = loyaltyProjectProgress?.earnedPoints ? loyaltyProjectProgress.earnedPoints : 0;
        doneTaskIds = loyaltyProjectProgress.completedLoyaltyTasks.map((clt) => {
          return clt.loyaltyTaskId;
        });
      }
    }

    actualLoyaltyTasks.forEach((task) => {
      const respTask = {
        id: task.id,
        title: task.title,
        points: task.points,
        startAt: task.startAt,
        endAt: task.endAt,
        type: task.type,
        body: getTasksBody(task, investor?.id, loyaltyProjectProgress),
        status: getStatus(task, doneTaskIds),
      };
      response.loyaltyTasks?.push(respTask);
    });

    return response;
  } catch (e) {
    console.log(e.message);
    return null;
  }
};

function calculateAvailablePoints(project: LoyaltyProject, tasks: LoyaltyTask[] | undefined) {
  if (!isProjectActive(project)) return 0;

  return (
    tasks?.reduce((previousValue, currentTask) => {
      if (isTaskExpired(currentTask)) return previousValue;

      return previousValue + currentTask.points;
    }, 0) || 0
  );
}

function calculateTotalPoints(project: LoyaltyProject, tasks: LoyaltyTask[] | undefined) {
  return (
    tasks?.reduce((previousValue, aTask) => {
      if (isProjectActive(project) && isTaskExpired(aTask)) return previousValue;

      return previousValue + aTask.points;
    }, 0) || 0
  );
}

function isTaskExpired(task: LoyaltyTask) {
  const NOW = new Date().getTime();

  if (task.endAt) return task.endAt?.getTime() < NOW;

  return false;
}

function isProjectActive(project: LoyaltyProject) {
  const NOW = new Date().getTime();

  return project.startAt.getTime() < NOW && NOW < project.endAt.getTime();
}

function getStatus(task: LoyaltyTask, doneTasks: number[]) {
  if (doneTasks && doneTasks.includes(task.id)) {
    return LoyaltyTaskStatus.Done;
  }

  const dateNow = new Date();
  if (task.startAt && task.endAt && dateNow > new Date(task.endAt)) return LoyaltyTaskStatus.Expired;

  return LoyaltyTaskStatus.Active;
}

function getTasksTypes(tasks: LoyaltyTask[] | undefined): string[] {
  let types;
  if (tasks) {
    types = [...new Set(tasks.map((item) => CommonLoyaltyTaskType[item.type]))];
  }
  return types || [];
}
