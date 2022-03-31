import { api } from '@core/services';

export default class ProjectService {
  public static getProject(id: string) {
    return api.get(`project/${id}`);
  }

  public static getAbi() {
    return api.get('abi');
  }

  public static postGetSignature(id: number, data: {wallet: string, amount: number}) {
    return api.post(`/project/${id}/transaction`, data);
  }
}
