import { api } from '@core/services';
import { GetProject } from '@common/interfaces';

export default class ProjectService {
  public static getProject(id: string): Promise<GetProject> {
    return api.get(`project/${id}`);
  }

  public static getAbi(): Promise<any> {
    return api.get('abi');
  }

  public static postGetSignature(id: number, data: {wallet: string, amount: number}): Promise<string> {
    return api.post(`/project/${id}/transaction`, data);
  }
}
