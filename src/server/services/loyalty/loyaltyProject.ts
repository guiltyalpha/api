import { getRepository } from 'typeorm';

import { logger } from '../../../shared/logger';
import * as correlator from 'correlation-id';
import { generateS3Path } from '../generateS3Path';

import { LoyaltyProject, Investor, LoyaltyProjectProgress, LoyaltyTask } from '../../../db/entity';
import { loyaltyProjectModel, investorModel } from '../../../db/models';

import { getActiveLoyaltyTask, getTasksBody } from './loyaltyTask';

import { getConfig } from '../../config';
import {
  CommonLoyaltyTaskType,
  GetLoyaltyProjectShort,
  GetLoyaltyProject,
  LoyaltyTaskDashboard,
  LoyaltyTaskStatus,
  LoyaltyProjectStatuses,
  LoyaltyTaskType,
  PartnerProject,
} from '../../../shared/types/interfaces/loyalty';
const log = logger(__filename);

export const getLoyaltyProjects = async (investorId: number | undefined): Promise<GetLoyaltyProjectShort[]> => {
  const $log = log.child({ traceId: correlator.getId(), method: 'getLoyaltyProjects' });
  $log.trace('getLoyaltyProjects');

  const loyaltyProjects = await loyaltyProjectModel.getAll();

  const response: GetLoyaltyProjectShort[] = [];

  loyaltyProjects.forEach((loyaltyProject) => {
    const dashboardProject = getBaseProjectInfo(loyaltyProject);

    response.push(dashboardProject);
  });
  return response;
};

export const getLoyaltyProject = async (linkTitle: LoyaltyProject['linkTitle'], investorId: number | undefined) => {
  const $log = log.child({ traceId: correlator.getId(), method: 'getLoyaltyProject' });
  $log.trace({ props: { linkTitle } }, 'getLoyaltyProject');

  try {
    const loyaltyProject = await getRepository(LoyaltyProject).findOneOrFail({
      where: { linkTitle },
      relations: ['loyaltyTasks'],
    });
    const investor = await getRepository(Investor).findOne({
      where: { id: investorId },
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
      loyaltyTasks: await mappingLoyaltyTasks(actualLoyaltyTasks, investor?.id, loyaltyProject),
    };

    return response;
  } catch (e) {
    log.error(e, 'ERROR');
    return null;
  }
};

function getBaseProjectInfo(loyaltyProject: LoyaltyProject) {
  const partnerProjects: PartnerProject[] = [];

  loyaltyProject.partnerProjects.forEach((partnerProject) => {
    partnerProjects.push({
      logo: generateS3Path(partnerProject.logo),
      verificationIcon: partnerProject.verificationIcon,
      name: partnerProject.name,
    });
  });

  const project = {
    linkTitle: loyaltyProject.linkTitle,
    name: loyaltyProject.projectName,
    startAt: loyaltyProject.startAt,
    endAt: loyaltyProject.endAt,
    status: '',
    rewards: {
      aq: loyaltyProject.tokensAmount,
    },
    partnerProjects: partnerProjects,
  };

  return project;
}

function defineProjectStatus(
 loyaltyProject: LoyaltyProject
): LoyaltyProjectStatuses {
  const now = new Date(Date.now());
  let status: LoyaltyProjectStatuses;
  if (loyaltyProject.startAt == null || loyaltyProject.startAt > now) {
    status = LoyaltyProjectStatuses.Soon;
  } else if
  return status;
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
  loyaltyProjectProgress: L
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
        body: await getTasksBody(aTask, investorId, loyaltyProjectProgress),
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
