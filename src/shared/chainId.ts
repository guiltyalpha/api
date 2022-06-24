import { Project } from '../db/entity/Project';
import { getConfig } from './config';

export const getChain = (network: Project['network']) => {
  const config = getConfig();

  switch (network) {
    case 'BSC': {
      return { chainId: 56, node: config.BSC_NODE };
    }

    case 'ETH': {
      return { chainId: 1, node: config.ETH_NODE };
    }

    case 'RINKEBY': {
      return { chainId: 4, node: config.RINKEBY_NODE };
    }

    case 'BSC_TEST': {
      return { chainId: 97, node: config.BSC_TEST_NODE };
    }

    case 'FUJI': {
      return { chainId: 43113, node: config.FUJI_NODE };
    }

    case 'AVALANCHE': {
      return { chainId: 43114, node: config.AVALANCHE_NODE };
    }
  }
};
