import { PartnerProject } from '../../../db/entity';
import { Logger } from '../logger';
import { emailUserModel, partnerProjectModel, taskProgressModel } from '../../../db/models';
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
import { invitesToPartnerProjectModel } from '../../../db/models/invitesToPartnerProject.model';
import { InvitesToPartnerProjectTypes } from '../../../db/types/interfaces/invitesToPartnerProject.types';
import { InvitesToPartnerProject } from '../../../db/entity/InvitesToPartnerProject';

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

export const checkPartnerProjectOwnership = async (
  partnerProjectLinkTitle: string,
  investorId: number,
  isInvited?: boolean,
) => {
  const partnerProject = await partnerProjectModel.getByLinkTitleAndInvestorId(partnerProjectLinkTitle, investorId);

  if (!partnerProject && isInvited) {
    const partnerProjectByInvite = await invitesToPartnerProjectModel.findOne({
      where: {
        investorId,
        partnerProject: {
          linkTitle: partnerProjectLinkTitle,
        },
      },
    });
    if (partnerProjectByInvite) {
      return partnerProjectByInvite.partnerProject;
    }
    throw new NotFoundError(NotFoundErrorKeys.NotFound, 'Partner project not found');
  }

  return partnerProject;
};

export const getInvestorPartnerProjects = async (investorId: number, invited?: boolean) => {
  const partnerProjects = await partnerProjectModel.getByInvestorId(investorId);

  const result: PartnerProjectBaseInfo[] = [];

  for (const item of partnerProjects) {
    const partnerProject = await getPartnerProjectBaseInfo(item);
    result.push(partnerProject);
  }

  if (invited) {
    const invites = await invitesToPartnerProjectModel.findAll({
      where: {
        investorId,
      },
      relations: ['partnerProject'],
    });

    for (const item of invites) {
      const partnerProject = await getPartnerProjectBaseInfo(item.partnerProject);
      result.push({
        ...partnerProject,
        isDeleted: true,
      });
    }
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
    quests: [],
  };

  result.participants = await taskProgressModel.getPartnerProjectParticipants(partnerProject.id);

  partnerProject.loyaltyProjects.forEach((loyaltyProject) => {
    if (!result.createdAt || new Date(result.createdAt).getTime() > new Date(loyaltyProject.startAt).getTime()) {
      result.createdAt = loyaltyProject.startAt;
    }
    if (result.quests) result.quests?.push(loyaltyProject);
  });

  return result;
}

export const inviteToPartnerProjectByEmail = async (
  linkTitle: string,
  { email }: InvitesToPartnerProjectTypes.InviteToPartnerProjectDTO,
): Promise<InvitesToPartnerProject> => {
  const partnerProject = await partnerProjectModel.getByLinkTitle(linkTitle);
  if (!partnerProject) throw new NotFoundError(NotFoundErrorKeys.NotFound, 'Project not found');

  const emailUser = await emailUserModel.getByEmail(email);
  if (!emailUser) {
  }

  // emailUser?.investorId

  return await invitesToPartnerProjectModel.create({
    status: 'pending',
    investorId: emailUser?.investorId,
    partnerProjectId: partnerProject.id,
  });
};

export const leaveInvestorFromPartnerProjectByInvestorId = async (
  linkTitle: string,
  investorId: number,
): Promise<InvitesToPartnerProject | undefined> => {
  const invite = await invitesToPartnerProjectModel.findOne({
    where: {
      investorId,
      partnerProject: {
        linkTitle,
      },
    },
  });

  if (!invite) throw new NotFoundError(NotFoundErrorKeys.NotFound, 'You are not invited to this project');

  return await invitesToPartnerProjectModel.update(invite.id, {
    status: 'leaved',
  });
};
