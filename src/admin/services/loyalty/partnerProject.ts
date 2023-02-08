import { PartnerProject } from '../../../db/entity';
import { partnerProjectModel } from '../../../db/models';
import { WrongParameterError } from '../../errors';
import { CreateUpdatePartnerProjectDto } from '../../types/dto/loyalty/PartnerProjectDto';
import { getConfig } from '../../config';

const dataToPartnerProject = (data: CreateUpdatePartnerProjectDto) => {
  const project = new PartnerProject();
  const config = getConfig();
  project.logo = data.logo || config.DEFAULT_PARTNER_PROJECT_LOGO;
  project.name = data.name;
  if (data.media) {
    project.media = data.media;
  }
  if (project.verificationIcon) {
    project.verificationIcon = data.verificationIcon;
  }

  return project;
};

export const getPartnerProjects = async () => {
  return await partnerProjectModel.getAll();
};

export const getPartnerProject = async (id: PartnerProject['id']) => {
  return await partnerProjectModel.getById(id);
};

export const createPartnerProject = async (data: CreateUpdatePartnerProjectDto) => {
  const partnerProject = dataToPartnerProject(data);
  const savedProject = await partnerProjectModel.create(partnerProject);
  return savedProject.id;
};

export const updatePartnerProject = async (id: PartnerProject['id'], dataDto: CreateUpdatePartnerProjectDto) => {
  const partnerProject = await partnerProjectModel.getById(id);

  if (!partnerProject) throw new WrongParameterError(`project doesn't exist`);

  const updatedProject = { ...partnerProject, ...dataDto } as PartnerProject;
  await partnerProjectModel.update(updatedProject);
};

export const deletePartnerProject = async (id: PartnerProject['id']) => {
  const partnerProject = await partnerProjectModel.getById(id);

  if (!partnerProject) throw new WrongParameterError(`project doesn't exist`);

  return partnerProjectModel.delete(id);
};
