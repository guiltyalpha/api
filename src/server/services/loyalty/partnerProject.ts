import { PartnerProject } from '../../../db/entity';
import { Logger } from '../logger';
import { partnerProjectModel, taskProgressModel } from '../../../db/models';
import { PartnerProjectBaseInfo } from '../../../db/types/interfaces/partnerProject';
import { getLocalization } from '../localization';
import { getConfig } from '../../config';
import {
  CreatePartnerProjectDto,
  UpdatePartnerProjectDto,
} from '../../../db/types/interfaces/loyalty/PartnerProjectDto';
import { NotFoundError, NotFoundErrorKeys } from '../../errors/NotFoundError';
import { saveImage } from '../image';
import { plainToClass } from 'class-transformer';
import { ImageDto } from '../../../db/types/interfaces/ImageDto';

const log = new Logger();

const dataToPartnerProject = (data: CreatePartnerProjectDto, investorId: number) => {
  const project = new PartnerProject();
  const config = getConfig();
  project.logo = data.logo || config.DEFAULT_PARTNER_PROJECT_LOGO;
  project.name = data.name;
  project.linkTitle = data.linkTitle;
  project.shortDescription = data.shortDescription || '';
  project.projectDescription = data.projectDescription || '';
  project.socialDescription = data.socialDescription || ':abbr[]';
  project.investorId = investorId;
  project.verificationIcon = false;

  return project;
};

export const getPartnerProject = async (linkTitle: PartnerProject['linkTitle'], language: string | undefined) => {
  log.info(`getPartnerProject: ${{ linkTitle }}`);
  const project = await partnerProjectModel.getByLinkTitle(linkTitle);

  return await getPartnerProjectBaseInfo(project, language);
};

export const createPartnerProject = async (data: CreatePartnerProjectDto, logo: any, investorId: number) => {
  log.info(`createPartnerProject: ${{ data, investorId }}`);

  let imageUrl = data.logo;

  if (!imageUrl && logo) {
    const saveImageDto = plainToClass(
      ImageDto,
      { ...logo, name: logo.originalname, data: logo.buffer, mimeType: logo.mimetype },
      {
        enableImplicitConversion: true,
        excludeExtraneousValues: true,
      },
    );
    imageUrl = (await saveImage(saveImageDto)) || '';
  }

  const partnerProject = dataToPartnerProject({ ...data, logo: imageUrl }, investorId);
  const savedProject = await partnerProjectModel.create(partnerProject);

  const newPartnerProject = await partnerProjectModel.getByLinkTitle(savedProject.linkTitle);

  return getPartnerProjectBaseInfo(newPartnerProject);
};

export const updatePartnerProject = async (
  data: UpdatePartnerProjectDto,
  logo: any,
  investorId: number,
  linkTitle: string,
) => {
  log.info(`updatePartnerProject ${{ data, investorId, linkTitle }}`);
  const partnerProject = await partnerProjectModel.getByLinkTitleAndInvestorId(linkTitle, investorId);

  if (!partnerProject) throw new NotFoundError(NotFoundErrorKeys.NotFound, `Project doesn't exist`);

  let imageUrl = data.logo;

  if (!imageUrl && logo) {
    const saveImageDto = plainToClass(
      ImageDto,
      { ...logo, name: logo.originalname, data: logo.buffer, mimeType: logo.mimetype },
      {
        enableImplicitConversion: true,
        excludeExtraneousValues: true,
      },
    );
    imageUrl = (await saveImage(saveImageDto)) || '';
  }

  const updatedData = { ...partnerProject } as PartnerProject;

  const config = getConfig();

  updatedData.logo = imageUrl || updatedData.logo || config.DEFAULT_PARTNER_PROJECT_LOGO;
  updatedData.name = data.name || updatedData.name;
  updatedData.shortDescription = data.shortDescription || updatedData.shortDescription || '';
  updatedData.projectDescription = data.projectDescription || updatedData.projectDescription || '';
  updatedData.socialDescription = data.socialDescription || updatedData.socialDescription || ':abbr[]';

  const updatedProject = await partnerProjectModel.update(updatedData);

  const newPartnerProject = await partnerProjectModel.getByLinkTitle(updatedProject.linkTitle);

  return getPartnerProjectBaseInfo(newPartnerProject);
};

export const checkPartnerProjectOwnership = async (partnerProjectLinkTitle: string, investorId: number) => {
  const partnerProject = await partnerProjectModel.getByLinkTitleAndInvestorId(partnerProjectLinkTitle, investorId);
  if (!partnerProject) throw new NotFoundError(NotFoundErrorKeys.NotFound, 'Partner project not found');

  return partnerProject;
};

export const getInvestorPartnerProjects = async (investorId: number) => {
  const partnerProjects = await partnerProjectModel.getByInvestorId(investorId);

  const result: PartnerProjectBaseInfo[] = [];

  for (const item of partnerProjects) {
    const partnerProject = await getPartnerProjectBaseInfo(item);
    result.push(partnerProject);
  }

  return result;
};

async function getPartnerProjectBaseInfo(
  partnerProject: PartnerProject,
  language?: string,
): Promise<PartnerProjectBaseInfo> {
  const result: PartnerProjectBaseInfo = {
    linkTitle: partnerProject.linkTitle,
    name: partnerProject.name,
    logo: partnerProject.logo,
    verificationIcon: partnerProject.verificationIcon,
    shortDescription: partnerProject.localizationId
      ? (await getLocalization(partnerProject.localizationId, language, 'shortDescription')) ||
        partnerProject.shortDescription
      : partnerProject.shortDescription,
    projectDescription: partnerProject.localizationId
      ? (await getLocalization(partnerProject.localizationId, language, 'projectDescription')) ||
        partnerProject.projectDescription
      : partnerProject.projectDescription,
    socialDescription: partnerProject.socialDescription,
    participants: 0,
    createdAt: null,
  };

  result.participants = await taskProgressModel.getPartnerProjectParticipants(partnerProject.id);

  partnerProject.loyaltyProjects.forEach((loyaltyProject) => {
    if (!result.createdAt || new Date(result.createdAt).getTime() > new Date(loyaltyProject.startAt).getTime()) {
      result.createdAt = loyaltyProject.startAt;
    }
  });

  return result;
}
