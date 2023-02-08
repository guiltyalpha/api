import { getRepository } from 'typeorm';

import { LoyaltyProject } from '../../../db/entity/LoyaltyProject';
import { loyaltyProjectModel, partnerProjectModel } from '../../../db/models';
import { WrongParameterError } from '../../errors';
import { createLoyaltyTask } from './loyaltyTask';
import { CreateLoyaltyProjectDto, UpdateLoyaltyProjectDto } from '../../types/dto/loyalty/LoyaltyProjectDto';

const dataToLoyaltyProject = async (data: CreateLoyaltyProjectDto) => {
  const project = new LoyaltyProject();
  project.projectDescription = data.projectDescription;
  project.projectName = data.projectName;
  project.linkTitle = data.linkTitle;
  project.startAt = data.startAt;
  project.endAt = data.endAt;
  if (data.claimingStartAt) {
    project.claimingStartAt = data.claimingStartAt;
  }

  if (data.claimingEndAt) {
    project.claimingEndAt = data.claimingEndAt;
  }

  if (data.partnerIds.length > 0) {
    project.partnerProjects = await partnerProjectModel.getByIds(data.partnerIds);
  }

  return project;
};

export const getLoyaltyProjects = async () => {
  return getRepository(LoyaltyProject).find();
};

export const getLoyaltyProject = async (id: LoyaltyProject['id']) => {
  return getRepository(LoyaltyProject).find({ where: { id }, relations: ['loyaltyTasks', 'partnerProjects'] });
};

export const createLoyaltyProject = async (data: CreateLoyaltyProjectDto) => {
  const loyaltyProject = await dataToLoyaltyProject(data);
  const savedProject = await loyaltyProjectModel.create(loyaltyProject);
  if (data?.loyaltyTasks && data?.loyaltyTasks.length > 0) {
    data.loyaltyTasks.forEach((taskData) => {
      createLoyaltyTask(savedProject.id, taskData);
    });
  }

  return savedProject.id;
};

export const updateLoyaltyProject = async (id: LoyaltyProject['id'], dataDto: UpdateLoyaltyProjectDto) => {
  const loyaltyProject = await loyaltyProjectModel.getById(id);

  if (!loyaltyProject) throw new WrongParameterError(`project doesn't exist`);

  if (dataDto.partnerIds && dataDto.partnerIds.length > 0) {
    loyaltyProject.partnerProjects = await partnerProjectModel.getByIds(dataDto.partnerIds);
    delete dataDto.partnerIds;
  }

  const updatedProject = { ...loyaltyProject, ...dataDto } as LoyaltyProject;
  await loyaltyProjectModel.update(updatedProject);
};

export const deleteLoyaltyProject = async (id: LoyaltyProject['id']) => {
  const loyaltyProject = await loyaltyProjectModel.getById(id);

  if (!loyaltyProject) throw new WrongParameterError(`project doesn't exist`);

  return loyaltyProjectModel.delete(id);
};
