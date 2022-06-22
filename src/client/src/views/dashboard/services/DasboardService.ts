import { api } from '@base/services';
import { AllocationsData } from '../models';

export class DashboardService {
  public static getAllocations(wallet: string, network: string): Promise<AllocationsData> {
    return api.get(`dashboard?wallet=${wallet}&network=${network}`);
  }

  public static getApplications(): Promise<any> {
    return api.get('/dashboard/projects');
  }
}
