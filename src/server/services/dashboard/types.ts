import { DashboardProject, DashboardSale } from '../../../db/types/interfaces/interface-index';

export interface DashboardAllocations {
  active: DashboardSale[];
  finished: DashboardSale[];
  list: DashboardProject[];
}
