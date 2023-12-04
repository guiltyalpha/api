import axios from 'axios';
import { getConfig } from '../config';
import {
  BadRequestError,
  BadRequestErrorKeys,
  ForbiddenError,
  ForbiddenErrorKeys,
  NotFoundError,
  NotFoundErrorKeys,
} from '../errors';
import { loyaltyProjectModel } from '../../db/models';
import { QuestStatus, QuestType } from '../../db/types/interfaces/loyalty';
import { getQuestParticipantsByLinkTitle } from '../../db/queries/internalAdmin';
import { getManager } from 'typeorm';
import { decryptData } from '../../admin/helpers/crypto';

const { FIREBASE_API_KEY } = getConfig();

export const validateToken = async (token: string) => {
  try {
    const { data } = await axios.post(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${FIREBASE_API_KEY}`,
      { idToken: token },
    );

    return Boolean(data?.users?.[0] && !data.users[0].disabled);
  } catch (error) {
    return false;
  }
};

export const getQuest = async (token: string, linkTitle: string) => {
  if (!token || !(await validateToken(token as string))) {
    throw new ForbiddenError(ForbiddenErrorKeys.NotCorrectCredentials);
  }

  const quest = await loyaltyProjectModel.getByLinkTitle(linkTitle);

  if (!quest) {
    throw new NotFoundError(NotFoundErrorKeys.NotFound);
  }

  return quest;
};

export const updateQuest = async (
  token: string,
  linkTitle: string,
  {
    visible,
    featured,
    title,
    description,
    projectType,
    questStatus,
    startAt,
    endAt,
  }: {
    visible: boolean;
    featured: boolean;
    title: string;
    description: string;
    projectType: QuestType;
    questStatus: QuestStatus;
    startAt: Date;
    endAt: Date;
  },
) => {
  if (!token || !(await validateToken(token as string))) {
    throw new ForbiddenError(ForbiddenErrorKeys.NotCorrectCredentials);
  }

  const quest = await loyaltyProjectModel.getByLinkTitle(linkTitle);

  if (startAt && endAt && new Date(startAt) > new Date(endAt)) {
    throw new BadRequestError(BadRequestErrorKeys.NotValidDataProvided, `startAt can not be grater than endAt`);
  }

  if (!quest) {
    throw new NotFoundError(NotFoundErrorKeys.NotFound);
  }

  return await loyaltyProjectModel.update({
    ...quest,
    visible,
    featured,
    title,
    description,
    projectType,
    questStatus,
    startAt,
    endAt,
  });
};

export const getQuestParticipants = async (token: string, linkTitle: string) => {
  if (!token || !(await validateToken(token as string))) {
    throw new ForbiddenError(ForbiddenErrorKeys.NotCorrectCredentials);
  }

  const quest = await loyaltyProjectModel.getByLinkTitle(linkTitle);
  if (!quest) {
    throw new NotFoundError(NotFoundErrorKeys.NotFound);
  }

  const manager = getManager();
  const result = await manager.query(getQuestParticipantsByLinkTitle, [quest.id]);

  return result;
};
