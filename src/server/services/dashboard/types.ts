import { DashboardProject, DashboardSale } from '../../types/interfaces';

export interface DashboardAllocations {
  active: DashboardSale[];
  finished: DashboardSale[];
  list: DashboardProject[];
}
