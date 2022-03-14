import { getRepository, IsNull } from 'typeorm';

import { Project } from '../../db/entity/Project';
import { GetProject, GetProjects } from '../../shared/interfaces';
import { generateS3Path } from './generateS3Path';

export const getProjects = async (): Promise<GetProjects[]> => {
  const projects = await getRepository(Project).find({
    where: { deletedAt: IsNull() },
    order: { projectStartAt: 'ASC' },
  });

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

    return resp;
  });
  return formatedProject;
};

export const getProject = async (id: Project['id']): Promise<GetProject> => {
  const project = await getRepository(Project).findOneOrFail({ where: { id, deletedAt: IsNull() } });

  console.log('getProject');

  const resp: GetProject = {
    backgroundImage: generateS3Path(project.backgroundImage),
    id: project.id,
    media: project.media,
    projectDescription: project.projectDescription.map((x) => {
      if (x.type !== 'image') return x;

      x.content = generateS3Path(x.content as string);

      return x;
    }),
    projectName: project.projectName,
    shortDescription: project.shortDescription,
    subscribeEndAt: project.subscribeEndAt,
    subscribeStartAt: project.subscribeStartAt,
    projectStartAt: project.projectStartAt,
    projectEndAt: project.projectEndAt,
  };

  return resp;
};
