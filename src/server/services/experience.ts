import { experienceModel } from '../../db/models/experience.model';
import { experienceProgressModel } from '../../db/models/experienceProgress.model';
import { ExperienceBodyType, ExperienceTaskType } from '../../db/types/interfaces/ExperienceDto';
import dateFormat from 'dateformat';
import { Logger } from '../helpers';
import { isCompletedAllTasksInQuest, isFirstCompletedTaskInQuest } from './loyalty/taskProgress/taskProgress';
const dataDogLogger = new Logger();

export const addExperience = async (
  investorId: number,
  data: {
    experienceType: ExperienceTaskType;
    body?: ExperienceBodyType;
  },
) => {
  const body: Record<string, string | number | boolean> = {};
  const experienceTask = await experienceModel.findOneByType(data.experienceType);
  const experienceProgress = await experienceProgressModel.findOneByParams({ investorId, type: data.experienceType });
  const uniqueExperienceTypes: ExperienceTaskType[] = [
    'connectTelegram',
    'connectTwitter',
    'connectDiscord',
    'connectWallet',
    'registerWithTwitter',
    'registerWithDiscord',
    'registerWithGoogle',
    'registerWithEmail',
    'registerWithPhone',
    'registerWithWallet',
    'connect2fa',
    'completeFirstTask',
    'completeAllTasks',
    'winScoreboardQuest',
    'winLuckyDrawQuest',
    'winGuaranteedQuest',
  ];

  if (!experienceTask) {
    dataDogLogger.info(`experienceTask with type ${data.experienceType} not found`);
    return;
  }

  if (uniqueExperienceTypes.includes(experienceTask.type) && experienceProgress) {
    dataDogLogger.info(`experienceProgress with type ${data.experienceType} already exists`);
    return;
  }

  if (experienceTask.type == 'inviteReferral' && experienceProgress && experienceTask.body) {
    experienceTask.points = experienceTask.body.concurrentReferralPoints
      ? (experienceTask.body.concurrentReferralPoints as number)
      : experienceTask.points;
  }

  if (
    experienceTask.type == 'dailyLogin' &&
    experienceProgress &&
    experienceTask.body &&
    experienceTask.body.concurrentDailyLoginPoints
  ) {
    const loginDates = (await experienceProgressModel.findByParams({ investorId, type: data.experienceType })).map(
      (experience) => dateFormat(experience.createdAt, 'yyyy-mm-dd'),
    );

    let concurentDailyLoginCount = 0;
    const currentDate = new Date();

    if (loginDates.includes(dateFormat(currentDate, 'yyyy-mm-dd'))) {
      dataDogLogger.info(`dailyVisit experience for current day already exists`);
      return;
    }

    currentDate.setDate(currentDate.getDate() - 1);

    while (loginDates.includes(dateFormat(currentDate, 'yyyy-mm-dd'))) {
      currentDate.setDate(currentDate.getDate() - 1);
      concurentDailyLoginCount++;
    }

    experienceTask.points = experienceTask.body.concurrentDailyLoginPoints[concurentDailyLoginCount - 1]
      ? experienceTask.body.concurrentDailyLoginPoints[concurentDailyLoginCount - 1]
      : experienceTask.points;
    body.concurentDailyLoginCount = concurentDailyLoginCount;
  }

  await experienceProgressModel.create({
    experienceTaskId: experienceTask.id,
    investorId,
    type: data.experienceType,
    earnedPoints: experienceTask.points,
    body,
  });

  return;
};

export const addExperienceOnCompleteTask = async (investor, loyaltyProjectId) => {
  const isCompletedAllTasks = await isCompletedAllTasksInQuest(investor.id, loyaltyProjectId);
  const isFirstTaskInQuest = await isFirstCompletedTaskInQuest(investor.id, loyaltyProjectId);

  if (isCompletedAllTasks) {
    await addExperience(investor.id, {
      experienceType: 'completeAllTasks',
    });
  } else if (isFirstTaskInQuest) {
    await addExperience(investor.id, {
      experienceType: 'completeFirstTask',
    });
  }
};
