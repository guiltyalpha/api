import { getRepository } from 'typeorm';

import { LoyaltyTask, LoyaltyProject, Investor, QuestProgress } from '../../../../db/entity';
import { isTaskCompleted } from './loyaltyTaskTypes';
import { loyaltyTaskBodyMapper } from './loyaltyTaskBody';
import { getLocalization } from '../../../../shared/services/localization';
import { saveQuestProgress } from '../questProgress';

export const completeLoyaltyTask = async (investorId: number, loyaltyTaskId: number, requestBody, language) => {
  const investor = await getRepository(Investor).findOneOrFail(investorId);
  const result = {
    status: false,
    body: {},
  };
  const loyaltyTask = await getLoyaltyTask(loyaltyTaskId);
  if (!loyaltyTask) return result;

  const taskActive = await isTaskActive(loyaltyTask);
  if (!taskActive) return result;

  result.status = await isTaskCompleted(investor.id, loyaltyTask, requestBody);

  if (result.status) {
    const questProgressByInvestor = await saveQuestProgress(investor, loyaltyTask, requestBody);
    result.body = await getTasksBody(loyaltyTask, investor.id, questProgressByInvestor, language);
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
  investorId: number | undefined,
  questProgressByInvestor: QuestProgress | undefined,
  language?: string,
) => {
  if (language != 'en' && language != undefined) {
    if (loyaltyTask.body.description != null) {
      if (loyaltyTask.body.description) {
        const localizedData = await getLocalization(loyaltyTask.localizationId, language, 'description');
        if (localizedData) loyaltyTask.body.description = localizedData;
      }
    }
    if ('isOnboardingTask' in loyaltyTask.body && loyaltyTask.body.isOnboardingTask) {
      if (loyaltyTask.title) {
        const localizedField = await getLocalization(loyaltyTask.localizationId, language, 'title');
        if (localizedField) loyaltyTask.title = localizedField;
      }
      if ('videoId' in loyaltyTask.body && loyaltyTask.body.videoId) {
        const localizedField = await getLocalization(loyaltyTask.localizationId, language, 'videoId');
        if (localizedField) loyaltyTask.body.videoId = localizedField;
      }
      if ('buttonText' in loyaltyTask.body && loyaltyTask.body.buttonText) {
        const localizedField = await getLocalization(loyaltyTask.localizationId, language, 'buttonText');
        if (localizedField) loyaltyTask.body.buttonText = localizedField;
      }
      if ('onboardingTitle' in loyaltyTask.body && loyaltyTask.body.onboardingTitle) {
        const localizedField = await getLocalization(loyaltyTask.localizationId, language, 'onboardingTitle');
        if (localizedField) loyaltyTask.body.onboardingTitle = localizedField;
      }
      if ('onboardingDescription' in loyaltyTask.body && loyaltyTask.body.onboardingDescription) {
        const localizedField = await getLocalization(loyaltyTask.localizationId, language, 'onboardingDescription');
        if (localizedField) loyaltyTask.body.onboardingDescription = localizedField;
      }
      // const localizedData = await mapLocalizationForOnboardingTasks(loyaltyTask, language);
      // if (localizedData) loyaltyTask = localizedData;
    }
  }
  return loyaltyTaskBodyMapper(loyaltyTask, investorId, questProgressByInvestor);
};

// Create mapLocalizationForOnboardingTasks function  which get localization for LoyaltyTask.title, LoyaltyTask.body.videoId, LoyalTask.body.buttonText, LoyaltyTask.body.onboardingTitle, LoyaltyTask.body.onboardingDescription
// export const mapLocalizationForOnboardingTasks = async (loyaltyTask: LoyaltyTask, language: string) => {
//   if ('videoId' in loyaltyTask.body && loyaltyTask.body.videoId) {
//     const localizedField = await getLocalization(loyaltyTask.localizationId, language, 'videoId');
//     if (localizedField) loyaltyTask.body.videoId = localizedField;
//   }
//   if ('buttonText' in loyaltyTask.body && loyaltyTask.body.buttonText) {
//     const localizedField = await getLocalization(loyaltyTask.localizationId, language, 'buttonText');
//     if (localizedField) loyaltyTask.body.buttonText = localizedField;
//   }
//   if ('onboardingTitle' in loyaltyTask.body && loyaltyTask.body.onboardingTitle) {
//     const localizedField = await getLocalization(loyaltyTask.localizationId, language, 'onboardingTitle');
//     if (localizedField) loyaltyTask.body.onboardingTitle = localizedField;
//   }
//   if ('onboardingDescription' in loyaltyTask.body && loyaltyTask.body.onboardingDescription) {
//     const localizedField = await getLocalization(loyaltyTask.localizationId, language, 'onboardingDescription');
//     if (localizedField) loyaltyTask.body.onboardingDescription = localizedField;
//   }
//   return loyaltyTask;
// };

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

export const isOnboardingTask = (loyaltyTask: LoyaltyTask) => {
  if ('isOnboardingTask' in loyaltyTask.body) {
    return loyaltyTask.body.isOnboardingTask;
  }

  return false;
};
