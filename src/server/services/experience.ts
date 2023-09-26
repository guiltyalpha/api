import { experienceModel } from '../../db/models/experience.model';
import { experienceProgressModel } from '../../db/models/experienceProgress.model';
import { NotFoundError, NotFoundErrorKeys } from '../errors/NotFoundError';
import { BadRequestError, BadRequestErrorKeys } from '../errors';
import { ExperienceTaskType } from '../../db/types/interfaces/ExperienceDto';
import { Logger } from '../helpers';
const dataDogLogger = new Logger();

export const addExperience = async (
  investorId: number,
  data: {
    experienceType: ExperienceTaskType;
    body?: any;
  },
) => {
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
  ];

  if (!experienceTask) {
    dataDogLogger.info(`experienceTask with type ${data.experienceType} not found`);
    return;
  }

  if (uniqueExperienceTypes.includes(experienceTask.type) && experienceProgress) {
    dataDogLogger.info(`experienceProgress with type ${data.experienceType} already exists`);
    return;
  }

  await experienceProgressModel.create({
    experienceTaskId: experienceTask.id,
    investorId,
    type: data.experienceType,
    earnedPoints: experienceTask.points,
    body: data.body,
  });

  return;
};
