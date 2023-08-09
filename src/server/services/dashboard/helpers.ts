import { getRepository } from 'typeorm';

import { Candidate, Participation, Project } from '../../../db/entity';
import { VestingItem } from '../../../db/entity/Sale';
import { ProjectStatus } from '../../../db/types/interfaces/interface-index';

export const isSaleWithoutVesting = (vesting: VestingItem[]) => {
  return vesting.filter((vestingRecord) => vestingRecord.claimDate === 0).length !== 0;
};

const isPasrticipated = (participations: Participation[], project: Project) => {
  return participations.filter((x) => x.sale.projectId === project.id).length > 0;
};

export const getProjectStatus = async (
  investorId: Participation['investorId'],
  project: Project,
  participations: Participation[],
): Promise<ProjectStatus | null> => {
  const now = new Date();

  if (project.whitelistBasicInfo && project.subscribeStartAt && project.subscribeEndAt) {
    if (project.subscribeEndAt > now && project.subscribeStartAt < now) return ProjectStatus.Applied;

    if (project.subscribeEndAt < now && project.projectEndAt && project.projectEndAt < now)
      return isPasrticipated(participations, project) ? ProjectStatus.Participated : ProjectStatus.NotFunded;

    if (project.subscribeEndAt < now) {
      const candidate = await getRepository(Candidate).findOne({
        where: { investorId, projectId: project.id },
      });
      return candidate && candidate.isWhitelisted ? ProjectStatus.Whitelisted : ProjectStatus.NotWhitelisted;
    }
  }

  if (project.projectEndAt && project.projectEndAt < now) {
    return isPasrticipated(participations, project) ? ProjectStatus.Participated : ProjectStatus.NotFunded;
  }

  return null;
};
