import { getRepository } from 'typeorm';

import { Project } from '../../../db/entity/Project';
import { WrongParameterError } from '../../errors';
import { CreateProjectDto, UpdateProjectDto } from '../../types/dto/project/ProjectDto';
import { createSocialTasks } from './socialTask';

const dataToProject = (data: CreateProjectDto) => {
  const project = new Project();
  project.avatar = data.avatar;
  project.backgroundImage = data.backgroundImage;
  project.media = data.media;
  project.projectAddress = data.projectAddress;
  project.projectCurrency = data.projectCurrency || null;
  project.projectEndAt = data.projectEndAt || null;
  project.projectStartAt = data.projectStartAt || null;
  project.projectType = data.projectType;
  project.projectDescription = data.projectDescription;
  project.projectName = data.projectName;
  project.subscribeEndAt = data.subscribeEndAt || null;
  project.subscribeStartAt = data.subscribeStartAt || null;
  project.tokenAddress = data.tokenAddress || null;
  project.tokenSymbol = data.tokenSymbol;
  project.shortDescription = data.shortDescription;
  project.previewImage = data.previewImage;
  project.participateButton = data.participateButton || null;
  project.showStickyMenu = data.showStickyMenu;
  project.projectCurrencyAddress = data.projectCurrencyAddress;
  project.projectCurrencyIcon = data.projectCurrencyIcon;
  project.network = data.network;
  project.linkTitle = data.linkTitle;
  project.whitelistProjectInfo = data.whitelistProjectInfo || null;
  project.whitelistBasicInfo = data.whitelistBasicInfo || null;

  return project;
};

export const getProject = async (id: Project['id']) => {
  return getRepository(Project).findOne({ where: { id }, relations: ['sales', 'socialTasks'] });
};

export const createProject = async (data: CreateProjectDto) => {
  const project = dataToProject(data);
  const savedProject = await getRepository(Project).save(project);

  if (data?.socialTasks) {
    await createSocialTasks(savedProject.id, data.socialTasks);
  }

  return savedProject.id;
};

export const updateProject = async (id: Project['id'], data: UpdateProjectDto) => {
  const projectRepository = getRepository(Project);
  const project = await projectRepository.findOne({
    id,
  });

  if (!project) throw new WrongParameterError(`project doesn't exist`);

  const updatedProject = { ...project, ...data } as Project;
  await projectRepository.save(updatedProject);
};

export const deleteProject = async (id: Project['id']) => {
  const projectRepository = getRepository(Project);
  const project = await projectRepository.findOne({
    where: { id },
  });

  if (!project) throw new WrongParameterError(`project doesn't exist`);

  project.deletedAt = new Date();
  return getRepository(Project).save(project);
};
