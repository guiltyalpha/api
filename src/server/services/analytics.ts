import axios from 'axios';
import { loyaltyProjectModel } from '../../db/models';
import { getConfig } from '../config';
import { taskProgressModel } from '../../db/models/taskProgressModel';
import { NotFoundError, NotFoundErrorKeys } from '../errors';
const config = getConfig();

export const getQuestAnalytics = async (questLinkTitle: string, investorId: number) => {
  const quest = await loyaltyProjectModel.getByLinkTitle(questLinkTitle);
  const countryVisits = await axios.get(
    `${config.ANALYTICS_DOMAIN}/events/countries?page_path=/quest/${questLinkTitle}`,
    {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    },
  );

  const visitsCountByInvestor = await axios.get(
    `${config.ANALYTICS_DOMAIN}/events/visits?page_path=/quest/${questLinkTitle}&investor_id=${investorId}`,
    {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    },
  );

  const participants = await taskProgressModel.getCountOfParticipantsByQuestId(quest.id);

  return {
    linkTitle: quest.linkTitle,
    title: quest.title,
    partnerProjects: [], // { title: string; linkTitle: string } []
    visits: visitsCountByInvestor,
    participants, // number; - get count of task progresses with unique investorId
    geography: countryVisits, // - get from analytics api
  };
};

export const getTasksCompletionAnalytics = async ({
  loyaltyProjectLinkTitle,
}: {
  loyaltyProjectLinkTitle: string;
}): Promise<{
  tasksCompletion: {
    id: number;
    title: string;
    completionCount: number;
    percentage: number;
  }[];
  tasksCountCompletion: {
    tasksCount: number;
    completionCount: number;
    percentage: number;
  }[];
}> => {
  const loyaltyProject = await loyaltyProjectModel.getByLinkTitle(loyaltyProjectLinkTitle);

  if (!loyaltyProject) throw new NotFoundError(NotFoundErrorKeys.NotFound);

  const participants = await taskProgressModel.getParticipants(loyaltyProject.id);

  const tasksCompletion = await taskProgressModel.getTasksCompletion(loyaltyProject.id);

  const tasksCountCompletion = await taskProgressModel.getTasksCountCompletion(loyaltyProject.id);

  return {
    tasksCompletion: tasksCompletion.map((item) => ({
      ...item,
      percentage: Number(((item.completionCount * 100) / participants).toFixed()),
    })),
    tasksCountCompletion: tasksCountCompletion.map((item) => ({
      ...item,
      percentage: Number(((item.completionCount * 100) / participants).toFixed(1)),
    })),
  };
};

export const getTasksCompletionByDates = async ({
  loyaltyProjectLinkTitle,
  start,
  end,
}: {
  loyaltyProjectLinkTitle: string;
  start?: number;
  end?: number;
}) => {
  const loyaltyProject = await loyaltyProjectModel.getByLinkTitle(loyaltyProjectLinkTitle);

  if (!loyaltyProject) throw new NotFoundError(NotFoundErrorKeys.NotFound);

  const startDate = start || new Date(loyaltyProject.startAt).getTime();

  const endDate = end || new Date(loyaltyProject.endAt).getTime();

  return taskProgressModel.getTasksCompletionByDates(loyaltyProject.id, startDate, endDate);
};
