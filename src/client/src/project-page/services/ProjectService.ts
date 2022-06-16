import { api } from '@core/services';
import { GetProject } from '@common/interfaces';
import { SignatureData } from '@base/project-page/models';

export default class ProjectService {
  public static getProject(id: string): Promise<GetProject> {
    return api.get(`project/${id}`);
  }

  public static getAbi(type: 'erc20' | 'erc721'): Promise<any> {
    return api.get(`abi/${type}`);
  }

  public static getProjectCurrencyAbi(): Promise<any> {
    return api.get('project-currency-abi');
  }

  public static postGetSignature(id: number, data: {wallet: string, amount: number}): Promise<SignatureData> {
    return api.post(`/sale/${id}/transaction`, data);
  }

  public static saveFulfilledAllocation(id: number, fulfilledAllocation: number): Promise<SignatureData> {
    return api.post(`/sale/${id}/fulfilled-allocation`, { fulfilledAllocation });
  }
}
