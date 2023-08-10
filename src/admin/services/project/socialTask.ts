import { getRepository } from 'typeorm';

import { Project, SocialTask } from '../../../db/entity';
import { WrongParameterError } from '../../errors';

import { CreateSocialTaskDto, UpdateSocialTaskDto } from '../../../db/types/interfaces/project/SocialTaskDto';

const dataToSocialTask = (projectId: Project['id'], data: CreateSocialTaskDto) => {
  const task = new SocialTask();
  task.socialMedia = data.socialMedia;
  task.taskTitle = data.taskTitle;
  task.taskDescription = data.taskDescription;
  task.actionTitle = data.actionTitle;
  task.actionLink = data.actionLink;
  task.projectId = projectId;

  return task;
};

export const createSocialTask = async (projectId: Project['id'], socialTaskDto: CreateSocialTaskDto) => {
  const task = dataToSocialTask(projectId, socialTaskDto);
  await getRepository(SocialTask).save(task);
  return task.id;
};

export const getSocialTasks = (projectId: Project['id']) => {
  return getRepository(SocialTask).find({ where: { projectId }, order: { id: 'ASC' } });
};

export const createSocialTasks = (projectId: Project['id'], socialTasks) => {
  return Promise.all(
    socialTasks.map(async (aSocialTask) => {
      return createSocialTask(projectId, aSocialTask);
    }),
  );
};

export const updateSocialTask = async (
  projectId: Project['id'],
  socialTaskId: SocialTask['id'],
  data: UpdateSocialTaskDto,
) => {
  const socialTaskRepository = getRepository(SocialTask);
  const socialTask = await socialTaskRepository.findOne({
    id: socialTaskId,
    projectId,
  });

  if (!socialTask) throw new WrongParameterError(`socialTask doesn't exist`);

  const updatedSocialTask = { ...socialTask, ...data } as SocialTask;
  await socialTaskRepository.save(updatedSocialTask);
};

export const deleteSocialTask = async (projectId: Project['id'], id: SocialTask['id']) => {
  const socialTaskRepository = getRepository(SocialTask);
  const socialTask = await socialTaskRepository.findOne({
    id,
    projectId,
  });

  if (!socialTask) throw new WrongParameterError(`socialTask doesn't exist`);

  await socialTaskRepository.delete({ projectId, id });
};
