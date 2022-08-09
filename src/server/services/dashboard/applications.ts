import { DashboardProject } from '../../../shared/interfaces';
import { getCandidatesByInvestorId } from '../candidate';
import { Investor, Participation, Project } from './../../../db/entity';
import { isSaleWithoutVesting } from './helpers';
import { getParticipations } from './participation';
import { getProjectStatus } from './projectStatus';

export const getDashboardApplicationsProjects = async (investor: Investor) => {
  const list: DashboardProject[] = [];

  const participations = await getParticipations(investor.id);

  for (const participant of participations) {
    if (isProjectWroteInList(list, participant.sale.projectId) || !isSaleWithoutVesting(participant.sale.vesting))
      continue;

    const applicationProject = await generateApplicationProject(investor.id, participant.sale.project, participations);
    list.push(applicationProject);
  }

  const candidates = await getCandidatesByInvestorId(investor.id);

  for (const candidate of candidates) {
    if (isProjectWroteInList(list, candidate.projectId)) continue;
    if (candidate.project.sales.filter((sale) => !isSaleWithoutVesting(sale.vesting)).length) continue;

    const applicationProject = await generateApplicationProject(investor.id, candidate.project, participations);
    list.push(applicationProject);
  }

  return { list };
};

const generateApplicationProject = async (
  investorId: Investor['id'],
  project: Project,
  participations: Participation[],
): Promise<DashboardProject> => {
  const status = await getProjectStatus(investorId, project, participations);
  return {
    projectId: project.id,
    projectName: project.projectName,
    projectNetwork: project.network,
    projectStartAt: project.projectStartAt,
    projectEndAt: project.projectEndAt,
    linkTitle: project.linkTitle,
    status,
  };
};

const isProjectWroteInList = (list: DashboardProject[], projectId: number) => {
  return list.find((item) => item.projectId === projectId);
};
