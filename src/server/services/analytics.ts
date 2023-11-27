import { loyaltyProjectModel, taskProgressModel } from '../../db/models';
import { NotFoundError, NotFoundErrorKeys } from '../errors';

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
