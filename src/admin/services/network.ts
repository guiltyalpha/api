import { getRepository } from 'typeorm';
import { Network } from '../../db/entity/Network';
import { CreateNetworkDto } from '../types/dto/CreateNetworkDto';

export const createNetwork = async (createNetworkDto: CreateNetworkDto) => {
  const network = new Network();

  network.chainId = createNetworkDto.chainId;
  network.icon = createNetworkDto.icon;
  network.networkName = createNetworkDto.networkName;
  network.blockExplorer = createNetworkDto.blockExplorer;
  network.currencySymbol = createNetworkDto.currencySymbol;
  network.rpcUrl = createNetworkDto.rpcUrl;

  await getRepository(Network).save(network);
};
