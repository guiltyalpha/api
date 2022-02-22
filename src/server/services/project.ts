import { getRepository } from 'typeorm';

import { Project } from '../../db/entity/Project';
import { GetProjects } from '../../shared/interfaces';
import { generateS3Path } from './generateS3Path';

export const getProjects = async () => {
  const projects = await getRepository(Project).find({ where: { visible: true }, order: { projectStartAt: 'ASC' } });

  const formatedProject = projects.map((x) => {
    const resp: GetProjects = {
      id: x.id,
      hardcap: x.hardCap,
      projectCurrency: x.projectCurrency,
      projectEndAt: x.projectEndAt,
      projectStartAt: x.projectStartAt,
      projectName: x.projectName,
      subscribeEndAt: x.subscribeEndAt,
      subscribeStartAt: x.subscribeStartAt,
      shortDescription: x.shortDescription,
      previewImage: generateS3Path(x.previewImage),
    };
    // x.backgroundImage = generateS3Path(x.backgroundImage);
    // x.avatar = generateS3Path(x.avatar);

    return resp;
  });
  return formatedProject;
};

export const getProject = async (id: Project['id']) => {
  const project = await getRepository(Project).findOne({ id, visible: true });

  if (project) {
    project.backgroundImage = generateS3Path(project.backgroundImage);
    project.avatar = generateS3Path(project.avatar);
  }

  return project;
};
