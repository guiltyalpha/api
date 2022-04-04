import { ProjectStatusParams } from '@home-page/models';

export default class ProjectStatusService {
  constructor() {
  }

  public static getProjectStatus(dates: ProjectStatusParams): string {
    const subscribeStartAt = dates.subscribeStartAt ? new Date(dates.subscribeStartAt) : null;
    const subscribeEndAt = dates.subscribeEndAt ? new Date(dates.subscribeEndAt) : null;
    const projectStartAt = dates.projectStartAt ? new Date(dates.projectStartAt) : null;
    const projectEndAt = dates.projectEndAt ? new Date(dates.projectEndAt) : null;

    switch (true) {
      case !subscribeStartAt && !subscribeEndAt && !projectStartAt && !projectEndAt || projectStartAt > new Date():
        return '';
      case projectEndAt && new Date() > projectEndAt:
        return 'ENDED';
      case projectStartAt && projectEndAt && projectStartAt < new Date() && projectEndAt > new Date():
        return 'SALE';
      case subscribeStartAt && subscribeEndAt && subscribeEndAt < new Date():
        return 'WHITELISTING CLOSED';
      case subscribeStartAt && subscribeEndAt && subscribeStartAt < new Date() && subscribeEndAt > new Date():
        return 'WHITELISTING OPEN';
      default:
        return 'TBA';
    }
  }

  public static transformStatus(status: string): string {
    return status.toLowerCase().replace(' ', '-');
  }
}
