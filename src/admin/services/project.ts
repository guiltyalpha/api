import { getRepository } from 'typeorm';
import { Project } from '../../db/entity/Project';
import { CreateProjectDto } from '../types/dto/CreateProjectDto';

const dataToProject = (data: CreateProjectDto) => {
  const project = new Project();
  project.accessType = data.accessType;
  project.avatar = data.avatar;
  project.backgroundImage = data.backgroundImage;
  project.creatorName = data.creatorName;
  project.hardCap = data.hardCap;
  project.maxAllocation = data.maxAllocation;
  project.media = data.media;
  project.minAllocation = data.minAllocation;
  project.projectAddress = data.projectAddress;
  project.projectCurrency = data.projectCurrency;
  project.projectEndAt = data.projectEndAt;
  project.projectStartAt = data.projectStartAt;
  project.projectType = data.projectType;
  project.projectDescription = data.projectDescription;
  project.projectName = data.projectName;
  project.status = data.status;
  project.subscribeEndAt = data.subscribeEndAt;
  project.subscribeStartAt = data.subscribeStartAt;
  project.tierCondition = data.tierCondition;
  project.tokenAddress = data.tokenAddress;
  project.tokenSymbol = data.tokenSymbol;
  project.totalSupply = data.totalSupply;
  project.vesting = data.vesting;
  project.visible = data.visible;
  project.shortDescription = data.shortDescription;
  project.previewImage = data.previewImage;

  return project;
};

export const createProject = async (data: CreateProjectDto) => {
  const project = dataToProject(data);

  const savedProject = await getRepository(Project).save(project);

  return savedProject.id;
};

export const changeVisibleStatus = async (id: Project['id'], status: boolean) => {
  await getRepository(Project).update(id, { visible: status });
};

export const getProject = async (id: Project['id']) => {
  const project = await getRepository(Project).findOne(id);

  return project;
};

export const updateProject = async (id: Project['id'], data: CreateProjectDto) => {
  const project = dataToProject(data);

  await getRepository(Project).update(id, project);
};
