import { DashboardSale } from '../../../shared/interfaces';

export interface DashboardAllocations {
  active: DashboardSale[];
  finished: DashboardSale[];
}
