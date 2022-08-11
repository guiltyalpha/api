import { api } from '@services';
import { AllocationsData, IClaimedAllocation } from '../models';

export class DashboardService {
  public static getAllocations(wallet: string, network: string): Promise<AllocationsData> {
    return api.get(`/dashboard?wallet=${wallet}&network=${network}`);
  }

  public static getApplications(): Promise<any> {
    return api.get('/dashboard/projects');
  }

  public static updateClaimedAllocation(data: IClaimedAllocation): Promise<any> {
    return api.put('/dashboard/update-claimed-allocation', data);
  }
}
