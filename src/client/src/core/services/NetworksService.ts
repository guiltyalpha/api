import { api } from '@core/services';
import { Network } from '@shared/models';

export default class NetworksService {
  public static getNetworks(): Promise<Array<Network>> {
    return api.get('networks');
  }
}
