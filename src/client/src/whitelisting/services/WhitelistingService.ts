import { api } from '@core/services';
import { WhitelistForProject } from '@common/interfaces';

export default class WhitelistingService {
  public static getSteps(projectLinkTitle: string): Promise<WhitelistForProject> {
    return api.get(`project/${projectLinkTitle}/whitelist`);
  }
}
