import * as correlator from 'correlation-id';

import { Project } from '../../../db/entity';
import { logger } from '../../../shared/logger';
import { getInvestor } from '../investor';
import { getDashboardAllocatedSales } from './allocations';
import { getDashboardApplicationsProjects } from './applications';
import { DashboardAllocations } from './types';
import { UpdateClaimedAllocationDto } from '../../types/dto/UpdateClaimedAllocationDto';
import { updateClaimedAllocation } from './claimedAllocation';

const log = logger(__filename);

export const getDashboardAllocations = async (
  network: Project['network'],
  wallet: string,
): Promise<DashboardAllocations> => {
  const investor = await getInvestor(wallet);

  if (!investor) return { active: [], finished: [], list: [] };

  // return getDashboardAllocatedSales(investor, network, wallet);
  const allocations = await getDashboardAllocatedSales(investor, network, wallet);
  const applications = await getDashboardApplicationsProjects(investor);

  return {
    active: allocations.active,
    finished: allocations.finished,
    list: applications.list,
  };
};

export const getDashboardApplications = async (wallet: string) => {
  const investor = await getInvestor(wallet);

  if (!investor) return { list: [] };

  return getDashboardApplicationsProjects(investor);
};

export const dashboardUpdateClaimedAllocation = async (UpdateClaimedAllocationDto: UpdateClaimedAllocationDto) => {
  const $log = log.child({ traceId: correlator.getId(), method: 'updateClaimedAllocation' });
  $log.trace(
    {
      props: {
        wallet: UpdateClaimedAllocationDto.wallet,
        saleId: UpdateClaimedAllocationDto.saleId,
      },
    },
    'updateClaimedAllocation',
  );
  const investor = await getInvestor(UpdateClaimedAllocationDto.wallet);

  if (!investor) return;

  updateClaimedAllocation(investor.id, UpdateClaimedAllocationDto.saleId, UpdateClaimedAllocationDto.wallet);
};
