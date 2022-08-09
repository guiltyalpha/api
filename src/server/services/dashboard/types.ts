import { DashboardProject, DashboardSale } from '../../../shared/interfaces';

export interface DashboardAllocations {
  active: DashboardSale[];
  finished: DashboardSale[];
  list: DashboardProject[];
}
