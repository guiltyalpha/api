import { getRepository } from 'typeorm';
import * as correlator from 'correlation-id';

import { Network } from '../../db/entity/Network';
import { generateS3Path } from './generateS3Path';

import { logger } from './logger';

const log = logger(__filename);

export const getNetworks = async () => {
  const $log = log.child({ traceId: correlator.getId(), method: 'getNetworks' });
  $log.trace('getNetworks');

  const networks = await getRepository(Network).find();

  return networks.map((network) => {
    return {
      chainId: network.chainId,
      name: network.name,
      rpcUrl: network.rpcUrl,
      blockExplorerName: network.blockExplorerName,
      blockExplorerUrl: network.blockExplorerUrl,
      currencyName: network.currencyName,
      currencySymbol: network.currencySymbol,
      currencyDecimals: network.currencyDecimals,
      icon: generateS3Path(network.icon),
      isTestNet: network.isTestNet,
    };
  });
};
