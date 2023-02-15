import { logger } from '../../../shared/logger';
import * as correlator from 'correlation-id';
import { generateS3Path } from '../generateS3Path';

import { LoyaltyProject, LoyaltyTask, QuestProgress } from '../../../db/entity';

import { getActiveLoyaltyTask, getTasksBody, isOnboardingTask } from './loyaltyTask';

import { getConfig } from '../../config';
import {
  CommonLoyaltyTaskType,
  GetLoyaltyProject,
  GetLoyaltyProjects,
  LoyaltyTaskDashboard,
  LoyaltyTaskStatus,
  LoyaltyTaskType,
} from '../../../shared/types/interfaces/loyalty';
import { loyaltyProjectModel } from '../../../db/models/loyaltyProjectModel';
import { questProgressModel } from '../../../db/models/questProgressModel';
import { investorModel } from '../../../db/models';
import { getLocalization } from '../localization';
import { getCompletedTaskFromQuestProgress } from './loyaltyProjectProgress';
const log = logger(__filename);

const { S3_BUCKET } = getConfig();

export const getLoyaltyProjects = async (investorId: number | undefined): Promise<GetLoyaltyProjects> => {
  const $log = log.child({ traceId: correlator.getId(), method: 'getLoyaltyProjects' });
  $log.trace('getLoyaltyProjects');

  const loyaltyProjects = await loyaltyProjectModel.getAllWithLoyaltyTasks();

  const investor = await investorModel.getByInvestorId(investorId);

  const questProgressByInvestor = investor
    ? await questProgressModel.getByInvestorIdWithRelations(investor.id, [
        'questCompletedTasks',
        'questCompletedFulfilledTasks',
        'suggestions',
        'questCompletedTwitterUnlimitedTasks',
      ])
    : [];

  const response: GetLoyaltyProjects = {
    participated: [],
    all: [],
    taskTypes: [],
  };

  loyaltyProjects.forEach((loyaltyProject) => {
    const actualLoyaltyTasks = getActiveLoyaltyTask(loyaltyProject.loyaltyTasks);

    const taskTypes = getTasksTypes(actualLoyaltyTasks);
    response.taskTypes = [...new Set([...response.taskTypes, ...taskTypes])];

    const questProgressByProjectId = questProgressByInvestor.find(
      (aQuestProgress) => aQuestProgress.loyaltyProjectId === loyaltyProject.id,
    );

    const dashboardProject = {
      ...getBaseProjectInfo(loyaltyProject, actualLoyaltyTasks),
      tasks: calculateProjectTasksCount(actualLoyaltyTasks, questProgressByProjectId),
      points: {
        total: calculateTotalPoints(actualLoyaltyTasks),
        earned: Math.round(questProgressByProjectId?.earnedPoints || 0),
      },
    };

    if (questProgressByProjectId) {
      response.participated.push(dashboardProject);
    } else {
      response.all.push(dashboardProject);
    }
  });
  return response;
};

export const getLoyaltyProject = async (
  linkTitle: LoyaltyProject['linkTitle'],
  investorId: number | undefined,
  language: string | undefined,
) => {
  const $log = log.child({ traceId: correlator.getId(), method: 'getLoyaltyProject' });
  $log.trace({ props: { linkTitle } }, 'getLoyaltyProject');

  try {
    const loyaltyProject = await loyaltyProjectModel.getByTitleWithLoyaltyTasks(linkTitle);
    if (language != 'en' && language != undefined) {
      loyaltyProject.projectDescription = await getLocalization(loyaltyProject.localizationId, language).then(
        (data) => {
          if (data != null) {
            return data;
          } else {
            return loyaltyProject.projectDescription;
          }
        },
      );
    }
    const actualLoyaltyTasks = getActiveLoyaltyTask(loyaltyProject.loyaltyTasks);

    const investor = await investorModel.getByInvestorId(investorId);

    if (!investor)
      return {
        ...getBaseProjectInfo(loyaltyProject, actualLoyaltyTasks),
        tasks: calculateProjectTasksCount(actualLoyaltyTasks, undefined),
        points: {
          total: calculateTotalPoints(actualLoyaltyTasks),
          earned: 0,
        },
        loyaltyTasks: await mappingLoyaltyTasks(actualLoyaltyTasks, undefined, undefined),
      };

    const questProgressByInvestor = await questProgressModel.getByInvestorIdAndProjectIdWithRelations(
      investor.id,
      loyaltyProject.id,
      ['questCompletedTasks', 'questCompletedFulfilledTasks', 'suggestions', 'questCompletedTwitterUnlimitedTasks'],
    );

    const loyaltyTasks = await mappingLoyaltyTasks(actualLoyaltyTasks, questProgressByInvestor, investor?.id, language);

    const response: GetLoyaltyProject = {
      ...getBaseProjectInfo(loyaltyProject, actualLoyaltyTasks),
      tasks: calculateProjectTasksCount(actualLoyaltyTasks, questProgressByInvestor),
      points: {
        total: calculateTotalPoints(actualLoyaltyTasks),
        earned: Math.round(questProgressByInvestor?.earnedPoints || 0),
      },
      loyaltyTasks,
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
    startAt: loyaltyProject.startAt,
    endAt: loyaltyProject.endAt,
    taskTypes: getTasksTypes(actualLoyaltyTasks),
  };
}

function calculateProjectTasksCount(actualLoyaltyTasks: LoyaltyTask[], questProgress: QuestProgress | undefined) {
  const countOfCompletedTasks = calculateCountOfCompletedTasks(questProgress);

  return {
    total: actualLoyaltyTasks.length,
    done: countOfCompletedTasks,
  };
}

export function calculateCountOfCompletedTasks(questProgress: QuestProgress | undefined) {
  return (
    (questProgress?.questCompletedTasks?.length || 0) +
    (questProgress?.questCompletedFulfilledTasks?.length || 0) +
    (questProgress?.questCompletedTwitterUnlimitedTasks?.length || 0)
  );
}

export async function mappingLoyaltyTasks(
  actualLoyaltyTasks: LoyaltyTask[],
  questProgressByInvestor: QuestProgress | undefined,
  investorId?: number,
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
        isOnboardingTask: isOnboardingTask(aTask),
        body: await getTasksBody(aTask, investorId, questProgressByInvestor, language),
        status: getStatus(aTask, questProgressByInvestor),
      };
    }),
  );
}

function calculateTotalPoints(tasks: LoyaltyTask[] | undefined) {
  return tasks?.reduce((previousValue, aTask) => previousValue + aTask.points, 0) || 0;
}

function getStatus(task: LoyaltyTask, questProgressByInvestor: QuestProgress | undefined) {
  const NOW = new Date();

  const completedTask = getCompletedTaskFromQuestProgress(task, questProgressByInvestor);

  if (task.type === LoyaltyTaskType.MultipleSuggestion) {
    if (!completedTask && task.endAt && NOW > new Date(task.endAt)) return LoyaltyTaskStatus.Expired;
    return LoyaltyTaskStatus.MultipleDone;
  }

  if (completedTask) {
    if ('unlimitedEndAt' in completedTask && completedTask.unlimitedEndAt) {
      if (NOW > new Date(completedTask.unlimitedEndAt)) return LoyaltyTaskStatus.Done;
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
