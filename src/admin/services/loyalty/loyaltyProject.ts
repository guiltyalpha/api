import { getRepository } from 'typeorm';

import { LoyaltyProject } from '../../../db/entity/LoyaltyProject';
import { WrongParameterError } from '../../errors';
import { createLoyaltyTask } from './loyaltyTask';
import { CreateLoyaltyProjectDto, UpdateLoyaltyProjectDto } from '../../types/dto/loyalty/LoyaltyProjectDto';
import { updateEndUnlimitedProgramDate } from './updateProgress/questUnlimitedProgress';

const dataToLoyaltyProject = (data: CreateLoyaltyProjectDto) => {
  const project = new LoyaltyProject();
  project.backgroundImage = data.backgroundImage;
  project.projectDescription = data.projectDescription;
  project.projectName = data.projectName;
  project.shortDescription = data.shortDescription;
  project.previewImage = data.previewImage;
  project.linkTitle = data.linkTitle;
  project.startAt = data.startAt;
  project.endAt = data.endAt;

  return project;
};

export const getLoyaltyProjects = async () => {
  return getRepository(LoyaltyProject).find();
};

export const getLoyaltyProject = async (id: LoyaltyProject['id']) => {
  return getRepository(LoyaltyProject).find({ where: { id }, relations: ['loyaltyTasks'] });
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
    where: { id },
    relations: ['loyaltyTasks'],
  });

  if (!loyaltyProject) throw new WrongParameterError(`project doesn't exist`);

  if (dataDto.endAt && dataDto.endAt !== loyaltyProject.endAt) {
    const unlimitedTasks =
      loyaltyProject.loyaltyTasks?.filter(
        (aLoyaltyTask) =>
          'additionalProgram' in aLoyaltyTask.body &&
          aLoyaltyTask.body.additionalProgram &&
          !aLoyaltyTask.body.additionalProgram.individualDuration,
      ) || [];

    if (unlimitedTasks.length) {
      await updateEndUnlimitedProgramDate(
        unlimitedTasks.map((task) => task.id),
        dataDto.endAt,
      );
    }
  }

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
