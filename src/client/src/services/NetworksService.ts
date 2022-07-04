import { api } from '@services';
import { Network } from '@models';

export default class NetworksService {
  public static getNetworks(): Promise<Array<Network>> {
    return api.get('networks');
  }
}
