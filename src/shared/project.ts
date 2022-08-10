import { CreateProjectDto, UpdateProjectDto } from '../admin/types/dto/project/ProjectDto';
import { Project } from '../db/entity';

export const isWhitelistingFields = (data: CreateProjectDto | UpdateProjectDto | Project) => {
  let result = false;

  ['subscribeEndAt', 'subscribeStartAt', 'whitelistProjectInfo', 'whitelistBasicInfo'].forEach((key) => {
    if (data[key]) result = true;
  });

  return result;
};

export const isWhitelistingFieldsExisted = (data: CreateProjectDto | UpdateProjectDto | Project) => {
  let result = true;
  ['subscribeEndAt', 'subscribeStartAt', 'whitelistProjectInfo', 'whitelistBasicInfo'].forEach((key) => {
    if (!data[key]) result = false;
  });

  return result;
};

export const isWhitelistingFieldsNull = (data: CreateProjectDto | UpdateProjectDto | Project) => {
  let result = true;
  ['subscribeEndAt', 'subscribeStartAt', 'whitelistProjectInfo', 'whitelistBasicInfo'].forEach((key) => {
    if (data[key] !== null) result = false;
  });

  return result;
};
