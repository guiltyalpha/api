import { api, LoggerService } from '@core/services';
import { GetProject } from '@common/interfaces';
import { WalletService } from '@shared/services';

export default class ProjectService {
  public static getProject(id: string): Promise<GetProject> {
    return api.get(`project/${id}`);
  }

  public static getAbi(): Promise<any> {
    return api.get('abi');
  }

  public static getProjectCurrencyAbi(): Promise<any> {
    return api.get('project-currency-abi');
  }

  public static postGetSignature(id: number, data: {wallet: string, amount: number}): Promise<string> {
    return api.post(`/sale/${id}/transaction`, data);
  }

  public static checkNetwork(chainId: number, providerChainId: number): Promise<any> {
    if (chainId && chainId !== providerChainId) {
      return WalletService.switchNetwork(chainId)
        .catch((err: any) => {
          LoggerService.warn('Network changing was declined by user', err);
        })
    } else {
      return Promise.resolve();
    }
  }
}
