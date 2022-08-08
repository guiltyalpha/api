import { api } from '@services';
import { GetProject } from '@common/interfaces';
import { SignatureData } from '@pages/project/models';

export class ProjectService {
  public static getProject(id: string): Promise<GetProject> {
    return api.get(`project/${id}`);
  }

  public static getAbi(type: 'erc20' | 'erc721'): Promise<any> {
    return api.get(`abi/${type}`);
  }

  public static getProjectCurrencyAbi(): Promise<any> {
    return api.get('project-currency-abi');
  }

  public static postGetSignature(id: number, data: { wallet: string, amount: number }): Promise<SignatureData> {
    return api.post(`/sale/${id}/transaction`, data);
  }

  public static saveFulfilledAllocation(id: number, fulfilledAllocation: number, transactionToken: string): Promise<SignatureData> {
    return api.post(`/sale/${id}/fulfilled-allocation`, { fulfilledAllocation, transactionToken });
  }
}
