import { api } from '@core/services';
import { AllocationsData, Network } from '@base/dashboard-page/models';

export default class DashboardService {
  public static getAllocations(wallet: string, network: string): Promise<AllocationsData> {
    return api.get(`dashboard?wallet=${wallet}&network=${network}`);
  }

  public static getNetworks(): Promise<Array<Network>> {
    return api.get('networks');
  }
}
