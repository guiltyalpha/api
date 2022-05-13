import { getRepository } from 'typeorm';
import * as correlator from 'correlation-id';

import { Network } from '../../db/entity/Network';
import { getConfig } from '../../shared/config';
import { generateS3Path } from './generateS3Path';

import { logger } from '../../shared/logger';

const log = logger(__filename);

export const getNetworks = async () => {
  const $log = log.child({ traceId: correlator.getId(), method: 'getNetworks' });
  $log.trace('getNetworks');

  let networks = await getRepository(Network).find();

  const config = getConfig();

  if (config.REACT_APP_ENVIRONMENT === 'prod') {
    networks = networks.filter((network) => ['BSC', 'ETH'].includes(network.networkName));
  }

  const result = networks.map((network) => {
    return {
      chainId: network.chainId,
      blockExplorer: network.blockExplorer,
      currencySymbol: network.currencySymbol,
      icon: generateS3Path(network.icon),
      networkName: network.networkName,
      rpcUrl: network.rpcUrl,
    };
  });

  return result;
};
