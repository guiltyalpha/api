import { getRepository } from 'typeorm';

import { LoyaltyProject, LoyaltyTask } from '../../../db/entity';
import { WrongParameterError } from '../../errors';
import { CreateLoyaltyTaskDto, LoyaltyTaskType } from '../../types/dto/loyalty/LoyaltyTaskDto';
import { getLoyaltyProject } from './loyaltyProject';

const dataToLoyaltyTask = (createTaskDto: CreateLoyaltyTaskDto) => {
  const loyaltyTask = new LoyaltyTask();

  loyaltyTask.title = createTaskDto.title;
  loyaltyTask.points = createTaskDto.points;
  loyaltyTask.startAt = createTaskDto.startAt;
  loyaltyTask.endAt = createTaskDto.endAt;
  loyaltyTask.type = createTaskDto.type;
  loyaltyTask.body = bodyMapping(createTaskDto.type, createTaskDto);

  return loyaltyTask;
};

const bodyMapping = (type: LoyaltyTaskType, data) => {
  switch (type) {
    case LoyaltyTaskType.VisitLink:
      return {
        link: data.link,
      };
    case LoyaltyTaskType.Fullfiled:
      return {
        desciption: data.desciption,
        answers: data.answers,
      };
  }
};

export const createLoyaltyTask = async (
  loyaltyProjectId: LoyaltyProject['id'],
  createTaskDto: CreateLoyaltyTaskDto,
) => {
  const loyaltyProject = await getLoyaltyProject(loyaltyProjectId);
  if (!loyaltyProject) throw new WrongParameterError(`loyaltyProject doesn't exist`);

  const loyaltyTask = dataToLoyaltyTask(createTaskDto);
  loyaltyTask.loyaltyProjectId = loyaltyProjectId;

  const savedLoyaltyProject = await getRepository(LoyaltyTask).save(loyaltyTask);

  return savedLoyaltyProject.id;
};

export const getLoyaltyTasks = async (loyaltyProjectId: LoyaltyProject['id']) => {
  const loyaltyProject = await getLoyaltyProject(loyaltyProjectId);
  if (!loyaltyProject) throw new WrongParameterError(`loyaltyProject doesn't exist`);

  const loyaltyTasks = await getRepository(LoyaltyTask).find({
    where: {
      loyaltyProjectId,
    },
  });

  return loyaltyTasks.map((aTask) => loyaltyTaskBodyMapping(aTask));
};

export const getLoyaltyTask = async (loyaltyProjectId: LoyaltyProject['id'], loyaltyTaskId: LoyaltyTask['id']) => {
  const loyaltyProject = await getLoyaltyProject(loyaltyProjectId);
  if (!loyaltyProject) throw new WrongParameterError(`loyaltyProject doesn't exist`);

  const loyaltyTask = await getRepository(LoyaltyTask).findOne({
    where: {
      loyaltyProjectId,
      id: loyaltyTaskId,
    },
  });

  if (!loyaltyTask) throw new WrongParameterError(`loyaltyTask doesn't exist`);

  return loyaltyTaskBodyMapping(loyaltyTask);
};

const loyaltyTaskBodyMapping = (aTask: LoyaltyTask) => {
  const fields = bodyMapping(aTask.type, aTask.body);
  delete aTask.body;
  return {
    ...aTask,
    ...fields,
  };
};

export const deleteLoyaltyTask = async (loyaltyProjectId: LoyaltyProject['id'], loyaltyTaskId: LoyaltyTask['id']) => {
  const loyaltyTask = await getLoyaltyTask(loyaltyProjectId, loyaltyTaskId);

  return getRepository(LoyaltyTask).delete(loyaltyTask.id);
};
