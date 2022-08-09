import { getRepository } from 'typeorm';

import { Candidate, Participation, Project } from '../../../db/entity';
import { VestingItem } from '../../../db/entity/Sale';
import { ProjectStatus } from '../../../shared/interfaces';

export const isSaleWithoutVesting = (vesting: VestingItem[]) => {
  return vesting.filter((vestingRecord) => vestingRecord.claimDate === 0).length !== 0;
};

export const getProjectStatus = async (
  investorId: Participation['investorId'],
  project: Project,
  participations: Participation[],
): Promise<ProjectStatus | null> => {
  const now = new Date();

  if (!project.projectStartAt) return null;

  if (project.whitelistBasicInfo && project.subscribeStartAt && project.subscribeEndAt) {
    if (project.subscribeEndAt > now && project.subscribeStartAt < now) return ProjectStatus.Applied;

    if (project.subscribeEndAt < now) {
      const candidate = await getRepository(Candidate).findOne({
        where: { investorId, projectId: project.id },
      });
      return candidate && candidate.isWhitelisted ? ProjectStatus.Whitelisted : ProjectStatus.NotWhitelisted;
    }
  }

  if (project.projectEndAt && project.projectEndAt < now) {
    participations = participations.filter((x) => x.sale.projectId === project.id);
    return participations.length > 0 ? ProjectStatus.Participated : ProjectStatus.NotFunded;
  }

  return null;
};
