import { api } from '@core/services';
import { AllocationsData } from '@base/dashboard-page/models';

export default class DashboardService {
  public static getAllocations(wallet: string, network: string): Promise<AllocationsData> {
    return api.get(`dashboard?wallet=${wallet}&network=${network}`);
  }

  public static getApplications(): Promise<any> {
    return api.get('/dashboard/projects');
  }
}
