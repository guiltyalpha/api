import { Network } from '../../db/entity/Network';
import { getRepository } from 'typeorm';

export const getChain = async (name: Network['networkName']) => {
  const network = await getRepository(Network).findOneOrFail({ where: { networkName: name } });
  return { chainId: network.chainId, node: network.rpcUrl };
};
