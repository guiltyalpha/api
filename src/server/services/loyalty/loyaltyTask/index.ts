import { getRepository } from 'typeorm';

import { LoyaltyTask, LoyaltyProject, LoyaltyProjectProgress, Investor } from '../../../../db/entity';
import { isTaskCompleted } from './loyaltyTaskTypes';
import { updateLoyaltyProjectProgress } from '../loyaltyProjectProgress';
import { loyaltyTaskBodyMapper } from './loyaltyTaskBody';
import { getLocalization } from '../../localization';

export const completeLoyaltyTask = async (wallet: string, loyaltyTaskId: number, requestBody, language?: string) => {
  const investor = await getRepository(Investor).findOneOrFail({ where: { wallet } });
  const result = {
    status: false,
    body: {},
  };
  const loyaltyTask = await getLoyaltyTask(loyaltyTaskId);
  if (!loyaltyTask) return result;

  const taskActive = await isTaskActive(loyaltyTask);
  if (!taskActive) return result;

  result.status = await isTaskCompleted(wallet, loyaltyTask, requestBody);

  if (result.status) {
    const loyaltyProjectProgress = await updateLoyaltyProjectProgress(investor, loyaltyTask, requestBody);
    result.body = await getTasksBody(loyaltyTask, investor.id, language, loyaltyProjectProgress);
  }
  return result;
};

const getLoyaltyTask = async (loyaltyTaskId: number) => {
  const loyaltyTask = await getRepository(LoyaltyTask).findOne({
    where: {
      id: loyaltyTaskId,
    },
    relations: ['loyaltyProject'],
  });

  if (!loyaltyTask) throw new Error(`loyaltyTask doesn't exist`);

  return loyaltyTask;
};

const isTaskActive = async (loyaltyTask: LoyaltyTask) => {
  const dateNow = new Date();

  const loyaltyProject = await getRepository(LoyaltyProject).findOneOrFail({
    where: { id: loyaltyTask.loyaltyProjectId },
  });
  const isProjectActive = new Date(loyaltyProject.startAt) < dateNow && dateNow < new Date(loyaltyProject.endAt);

  if (!isProjectActive) return false;

  loyaltyTask.startAt = loyaltyTask.startAt || loyaltyProject.startAt;
  loyaltyTask.endAt = loyaltyTask.endAt || loyaltyProject.endAt;

  return new Date(loyaltyTask.startAt) < dateNow && dateNow < new Date(loyaltyTask.endAt);
};

export const getTasksBody = async (
  loyaltyTask: LoyaltyTask,
  investorId?: number,
  language?: string,
  loyaltyProjectProgress?: LoyaltyProjectProgress,
) => {
  const completedTaskData = loyaltyProjectProgress?.completedLoyaltyTasks.find(
    (clt) => clt.loyaltyTaskId === loyaltyTask.id,
  );
  if (loyaltyTask.body.description != null) {
    if (language != 'en' && language != undefined) {
      loyaltyTask.body.description = await getLocalization(loyaltyTask.localizationId, language).then((data) => {
        if (data != null) {
          return data;
        } else {
          return loyaltyTask.body.description;
        }
      });
    }
  }
  return loyaltyTaskBodyMapper(loyaltyTask, completedTaskData, investorId);
};

export const getActiveLoyaltyTask = (loyaltyTasks?: LoyaltyTask[]) => {
  const NOW_IN_MILLISECONDS = new Date().getTime();
  return (
    loyaltyTasks?.filter((aTask) => {
      if (!aTask.startAt) return true;

      if (aTask.startAt.getTime() > NOW_IN_MILLISECONDS) return false;
      return true;
    }) || []
  );
};
