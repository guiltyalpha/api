import { getRepository } from 'typeorm';

import { LoyaltyProject } from '../../../db/entity/LoyaltyProject';
import { WrongParameterError } from '../../errors';
import { createLoyaltyTask } from './loyaltyTask';
import { CreateLoyaltyProjectDto, UpdateLoyaltyProjectDto } from '../../types/dto/loyalty/LoyaltyProjectDto';

const dataToLoyaltyProject = (data: CreateLoyaltyProjectDto) => {
  const project = new LoyaltyProject();
  project.avatar = data.avatar;
  project.backgroundImage = data.backgroundImage;
  project.media = data.media;
  project.projectDescription = data.projectDescription;
  project.projectName = data.projectName;
  project.shortDescription = data.shortDescription;
  project.previewImage = data.previewImage;
  project.linkTitle = data.linkTitle;
  project.startAt = data.projectStartAt;
  project.endAt = data.projectEndAt;

  return project;
};

export const getLoyaltyProjects = async () => {
  return getRepository(LoyaltyProject).find();
};

export const getLoyaltyProject = async (id: LoyaltyProject['id']) => {
  return getRepository(LoyaltyProject).findOne({ where: { id }, relations: ['loyaltyTasks'] });
};

export const createLoyaltyProject = async (data: CreateLoyaltyProjectDto) => {
  const loyaltyProject = dataToLoyaltyProject(data);
  const savedProject = await getRepository(LoyaltyProject).save(loyaltyProject);
  if (data?.loyaltyTasks && data?.loyaltyTasks.length > 0) {
    data.loyaltyTasks.forEach((taskData) => {
      createLoyaltyTask(savedProject.id, taskData);
    });
  }

  return savedProject.id;
};

export const updateLoyaltyProject = async (id: LoyaltyProject['id'], dataDto: UpdateLoyaltyProjectDto) => {
  const loyaltyProjectRepository = getRepository(LoyaltyProject);
  const loyaltyProject = await loyaltyProjectRepository.findOne({
    id,
  });

  if (!loyaltyProject) throw new WrongParameterError(`project doesn't exist`);

  const updatedProject = { ...loyaltyProject, ...dataDto } as LoyaltyProject;
  await loyaltyProjectRepository.save(updatedProject);
};

export const deleteLoyaltyProject = async (id: LoyaltyProject['id']) => {
  const projectRepository = getRepository(LoyaltyProject);
  const loyaltyProject = await projectRepository.findOne({
    where: { id },
  });

  if (!loyaltyProject) throw new WrongParameterError(`project doesn't exist`);

  return projectRepository.delete({ id });
};
