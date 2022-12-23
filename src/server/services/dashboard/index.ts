import * as correlator from 'correlation-id';

import { Project } from '../../../db/entity';
import { logger } from '../../../shared/logger';
import { getDashboardAllocatedSales } from './allocations';
import { getDashboardApplicationsProjects } from './applications';
import { UpdateClaimedAllocationDto } from '../../types/dto/UpdateClaimedAllocationDto';
import { updateClaimedAllocation } from './claimedAllocation';
import { investorService } from '../../../shared/services/investorService';

const log = logger(__filename);

export const getDashboardAllocations = async (network: Project['network'], wallet: string) => {
  const investor = await investorService.getByWallet(wallet);

  if (!investor) return { active: [], finished: [], list: [] };

  return getDashboardAllocatedSales(investor, network, wallet);
};

export const getDashboardApplications = async (wallet: string) => {
  const investor = await investorService.getByWallet(wallet);

  if (!investor) return { list: [] };

  return getDashboardApplicationsProjects(investor);
};

export const dashboardUpdateClaimedAllocation = async (updateClaimedAllocationDto: UpdateClaimedAllocationDto) => {
  const $log = log.child({ traceId: correlator.getId(), method: 'updateClaimedAllocation' });
  $log.trace(
    {
      props: {
        wallet: updateClaimedAllocationDto.wallet,
        saleId: updateClaimedAllocationDto.saleId,
      },
    },
    'updateClaimedAllocation',
  );
  const investor = await investorService.getByWallet(updateClaimedAllocationDto.wallet);

  if (!investor) return;

  updateClaimedAllocation(investor.id, updateClaimedAllocationDto.saleId, updateClaimedAllocationDto.wallet);
};
