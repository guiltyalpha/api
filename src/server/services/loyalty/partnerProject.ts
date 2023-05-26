import { PartnerProject } from '../../../db/entity';
import * as correlator from 'correlation-id';
import { getLocalization } from '../localization';
import { PartnerProjectBaseInfo } from '../../types/interfaces/partnerProject';
import { partnerProjectModel } from '../../../db/models';
import { logger } from '../logger';

const log = logger(__filename);

export const getPartnerProject = async (linkTitle: PartnerProject['linkTitle'], language: string | undefined) => {
  const $log = log.child({ traceId: correlator.getId(), method: 'getLoyaltyProject' });
  $log.trace({ props: { linkTitle } }, 'getLoyaltyProject');
  const project = await partnerProjectModel.getByLinkTitle(linkTitle);

  return await getPartnerProjectBaseInfo(project, language);
};
async function getPartnerProjectBaseInfo(
  partnerProject: PartnerProject,
  language: string | undefined,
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

  partnerProject.loyaltyProjects.forEach((loyaltyProject) => {
    result.participants += loyaltyProject.questProgresses.length;
    if (!result.createdAt || new Date(result.createdAt).getTime() > new Date(loyaltyProject.startAt).getTime()) {
      result.createdAt = loyaltyProject.startAt;
    }
  });

  return result;
}
