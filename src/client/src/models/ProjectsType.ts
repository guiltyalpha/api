import { GetProjects } from '@common/interfaces';

export interface GroupedProjects {
  liveProjects: GetProjects[];
  previousProjects: GetProjects[];
  upcomingProjects: GetProjects[];
}
