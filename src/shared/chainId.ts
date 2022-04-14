import { Project } from '../db/entity/Project';
import { getConfig } from './config';

export const getChain = (network: Project['network']) => {
  const config = getConfig();

  switch (network) {
    case 'BSC': {
      return { chaindId: 56, node: config.BSC_NODE };
    }

    case 'ETH': {
      return { chaindId: 1, node: config.ETH_NODE };
    }

    case 'RINKEBY': {
      return { chaindId: 4, node: config.RINKEBY_NODE };
    }
  }
};
