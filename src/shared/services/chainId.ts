import { Network } from '../../db/entity/Network';
import { getRepository } from 'typeorm';

export const getChain = async (name: Network['name']) => {
  const network = await getRepository(Network).findOneOrFail({ where: { name } });
  return { chainId: network.chainId, node: network.rpcUrl };
};
