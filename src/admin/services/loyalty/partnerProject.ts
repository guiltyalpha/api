import { PartnerProject } from '../../../db/entity';
import { partnerProjectModel } from '../../../db/models';
import { WrongParameterError } from '../../errors';
import { CreatePartnerProjectDto, UpdatePartnerProjectDto } from '../../types/dto/loyalty/PartnerProjectDto';
import { getConfig } from '../../config';

const dataToPartnerProject = (data: CreatePartnerProjectDto) => {
  const project = new PartnerProject();
  const config = getConfig();
  project.linkTitle = data.linkTitle;
  project.logo = data.logo || config.DEFAULT_PARTNER_PROJECT_LOGO;
  project.name = data.name;

  project.linkTitle = data.linkTitle;
  project.shortDescription = data.shortDescription || '';
  project.projectDescription = data.projectDescription || '';
  project.socialDescription = data.socialDescription || ':abbr[]';
  project.investorId = data.investorId;
  project.localizationId = data.localizationId;

  if (data.verificationIcon) {
    project.verificationIcon = data.verificationIcon;
  }

  project.shortDescription = data.shortDescription || '';
  project.projectDescription = data.projectDescription || '';
  project.socialDescription = data.socialDescription || ':abbr[]';
  project.localizationId = data.localizationId || '';

  return project;
};

export const getPartnerProjects = async () => {
  return await partnerProjectModel.getAll();
};

export const getPartnerProject = async (id: PartnerProject['id']) => {
  return await partnerProjectModel.getById(id);
};

export const createPartnerProject = async (data: CreatePartnerProjectDto) => {
  const partnerProject = dataToPartnerProject(data);
  const savedProject = await partnerProjectModel.create(partnerProject);
  return savedProject.id;
};

export const updatePartnerProject = async (id: PartnerProject['id'], dataDto: UpdatePartnerProjectDto) => {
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
