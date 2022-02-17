import { getRepository } from 'typeorm';

import { Project } from '../../db/entity/Project';
import { generateS3Path } from './generateS3Path';

export const getProjects = async () => {
  const projects = await getRepository(Project).find({ where: { visible: true } });

  const formatedProject = projects.map((x) => {
    x.backgroundImage = generateS3Path(x.backgroundImage);
    x.avatar = generateS3Path(x.avatar);

    return x;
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
