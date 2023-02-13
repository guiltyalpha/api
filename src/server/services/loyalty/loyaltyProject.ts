import { getRepository } from 'typeorm';
import { logger } from '../../../shared/logger';
import * as correlator from 'correlation-id';
import { generateS3Path } from '../generateS3Path';

import { LoyaltyProject, Investor, LoyaltyProjectProgress, LoyaltyTask } from '../../../db/entity';

import { getActiveLoyaltyTask, getTasksBody } from './loyaltyTask';

import {
  GetLoyaltyProjects,
  GetLoyaltyProject,
  LoyaltyTaskStatus,
  CommonLoyaltyTaskType,
  LoyaltyTaskDashboard,
  LoyaltyTaskType,
} from '../../../shared/interfaces/loyalty';
import { getConfig } from '../../config';
import { getLocalization } from '../localization';
const log = logger(__filename);

const { S3_BUCKET } = getConfig();

export const getLoyaltyProjects = async (wallet: Investor['wallet']): Promise<GetLoyaltyProjects> => {
  const $log = log.child({ traceId: correlator.getId(), method: 'getLoyaltyProjects' });
  $log.trace('getLoyaltyProjects');

  const loyaltyProjects = await getRepository(LoyaltyProject).find({
    relations: ['loyaltyTasks', 'loyaltyProjectProgresses'],
  });

  const investor = await getRepository(Investor).findOne({
    where: { wallet },
    relations: ['loyaltyProjectProgresses'],
  });

  const response: GetLoyaltyProjects = {
    participated: [],
    all: [],
    taskTypes: [],
  };

  loyaltyProjects.forEach((loyaltyProject) => {
    const actualLoyaltyTasks = getActiveLoyaltyTask(loyaltyProject.loyaltyTasks);

    const taskTypes = getTasksTypes(actualLoyaltyTasks);
    response.taskTypes = [...new Set([...response.taskTypes, ...taskTypes])];

    const loyaltyProjectProgress = investor?.loyaltyProjectProgresses.find(
      (lpp) => lpp.loyaltyProjectId === loyaltyProject.id,
    );

    const dashboardProject = {
      ...getBaseProjectInfo(loyaltyProject, actualLoyaltyTasks),
      tasks: calculateProjectTasksCount(actualLoyaltyTasks, loyaltyProjectProgress),
      points: calculateProjectPointsCount(loyaltyProject, actualLoyaltyTasks, loyaltyProjectProgress),
    };

    if (loyaltyProjectProgress) {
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
  language?: string,
) => {
  const $log = log.child({ traceId: correlator.getId(), method: 'getLoyaltyProject' });
  $log.trace({ props: { linkTitle } }, 'getLoyaltyProject');

  try {
    const loyaltyProject = await getRepository(LoyaltyProject).findOneOrFail({
      where: { linkTitle },
      relations: ['loyaltyTasks'],
    });
    if (language != 'en' && language != undefined) {
      loyaltyProject.projectDescription = await getLocalization(loyaltyProject.projectDescription, language).then(
        (data) => {
          if (data != null) {
            return data;
          } else {
            return loyaltyProject.projectDescription;
          }
        },
      );
    }
    const investor = await getRepository(Investor).findOne({
      where: { wallet },
      relations: ['loyaltyProjectProgresses'],
    });

    const actualLoyaltyTasks = getActiveLoyaltyTask(loyaltyProject.loyaltyTasks);

    const loyaltyProjectProgress = investor?.loyaltyProjectProgresses?.find(
      (lpp) => lpp.loyaltyProjectId === loyaltyProject.id,
    );

    const response: GetLoyaltyProject = {
      ...getBaseProjectInfo(loyaltyProject, actualLoyaltyTasks),
      tasks: calculateProjectTasksCount(actualLoyaltyTasks, loyaltyProjectProgress),
      points: calculateProjectPointsCount(loyaltyProject, actualLoyaltyTasks, loyaltyProjectProgress),
      loyaltyTasks: await mappingLoyaltyTasks(actualLoyaltyTasks, investor?.id, loyaltyProjectProgress, language),
    };

    return response;
  } catch (e) {
    log.error(e, 'ERROR');
    return null;
  }
};

function getBaseProjectInfo(loyaltyProject: LoyaltyProject, actualLoyaltyTasks: LoyaltyTask[]) {
  return {
    id: loyaltyProject.id,
    linkTitle: loyaltyProject.linkTitle,
    bucket: S3_BUCKET,
    previewImage: generateS3Path(loyaltyProject.previewImage),
    projectName: loyaltyProject.projectName,
    shortDescription: loyaltyProject.shortDescription,
    projectDescription: loyaltyProject.projectDescription,
    backgroundImage: loyaltyProject.backgroundImage ? generateS3Path(loyaltyProject.backgroundImage) : null,
    avatar: loyaltyProject.avatar ? generateS3Path(loyaltyProject.avatar) : null,
    media: loyaltyProject.media
      ? Array.isArray(loyaltyProject.media)
        ? loyaltyProject.media
        : [loyaltyProject.media]
      : [],
    startAt: loyaltyProject.startAt,
    endAt: loyaltyProject.endAt,
    taskTypes: getTasksTypes(actualLoyaltyTasks),
  };
}

function calculateProjectTasksCount(
  actualLoyaltyTasks: LoyaltyTask[],
  loyaltyProjectProgress?: LoyaltyProjectProgress,
) {
  return {
    total: actualLoyaltyTasks.length,
    done: loyaltyProjectProgress?.completedLoyaltyTasks ? loyaltyProjectProgress.completedLoyaltyTasks.length : 0,
  };
}

function calculateProjectPointsCount(
  loyaltyProject: LoyaltyProject,
  actualLoyaltyTasks: LoyaltyTask[],
  loyaltyProjectProgress?: LoyaltyProjectProgress,
) {
  return {
    total: calculateTotalPoints(actualLoyaltyTasks),
    earned: Math.round(loyaltyProjectProgress?.earnedPoints || 0),
    available: calculateAvailablePoints(loyaltyProject, actualLoyaltyTasks),
  };
}

async function mappingLoyaltyTasks(
  actualLoyaltyTasks: LoyaltyTask[],
  investorId?: number,
  loyaltyProjectProgress?: LoyaltyProjectProgress,
  language?: string,
): Promise<LoyaltyTaskDashboard[]> {
  return Promise.all(
    actualLoyaltyTasks.map(async (aTask) => {
      return {
        id: aTask.id,
        title: aTask.title,
        points: aTask.points,
        startAt: aTask.startAt,
        endAt: aTask.endAt,
        type: aTask.type,
        body: await getTasksBody(aTask, investorId, language, loyaltyProjectProgress),
        status: getStatus(aTask, loyaltyProjectProgress),
      };
    }),
  );
}

function calculateAvailablePoints(project: LoyaltyProject, tasks: LoyaltyTask[] | undefined) {
  if (!isProjectActive(project)) return 0;

  return (
    tasks?.reduce((previousValue, currentTask) => {
      if (isTaskExpired(currentTask)) return previousValue;

      return previousValue + currentTask.points;
    }, 0) || 0
  );
}

function calculateTotalPoints(tasks: LoyaltyTask[] | undefined) {
  return tasks?.reduce((previousValue, aTask) => previousValue + aTask.points, 0) || 0;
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

function getStatus(task: LoyaltyTask, loyaltyProjectProgress?: LoyaltyProjectProgress) {
  const NOW = new Date();

  const completedTask = loyaltyProjectProgress?.completedLoyaltyTasks.find(
    (completedTask) => completedTask.loyaltyTaskId === task.id,
  );

  if (task.type === LoyaltyTaskType.MultipleSuggestion) {
    if (!completedTask && task.endAt && NOW > new Date(task.endAt)) return LoyaltyTaskStatus.Expired;
    return LoyaltyTaskStatus.MultipleDone;
  }

  if (completedTask) {
    if (completedTask.body && completedTask.body.additionalProgram) {
      if (NOW > new Date(completedTask.body.additionalProgram.additionalProgramEndAt)) return LoyaltyTaskStatus.Done;
      return LoyaltyTaskStatus.AdditionalProgram;
    }
    return LoyaltyTaskStatus.Done;
  }

  if (task.endAt && NOW > new Date(task.endAt)) return LoyaltyTaskStatus.Expired;

  return LoyaltyTaskStatus.Active;
}

function getTasksTypes(tasks: LoyaltyTask[] | undefined): string[] {
  let types;
  if (tasks) {
    types = [...new Set(tasks.map((item) => CommonLoyaltyTaskType[item.type]))];
  }
  return types || [];
}
