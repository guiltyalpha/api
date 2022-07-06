import e from 'express';
import { getRepository } from 'typeorm';
import { Network } from '../../db/entity/Network';
import { CreateNetworkDto, UpdateNetworkDto } from '../types/dto/CreateNetworkDto';

export const getNetworks = async () => {
  return getRepository(Network).find();
};

export const createNetwork = async (createNetworkDto: CreateNetworkDto) => {
  const network = new Network();

  network.chainId = createNetworkDto.chainId;
  network.icon = createNetworkDto.icon;
  network.networkName = createNetworkDto.networkName;
  network.blockExplorer = createNetworkDto.blockExplorer;
  network.currencySymbol = createNetworkDto.currencySymbol;
  network.rpcUrl = createNetworkDto.rpcUrl;

  const savedNetwork = await getRepository(Network).save(network);
  return savedNetwork.id;
};

export const updateNetwork = async (id: Network['id'], updateNetworkDto: UpdateNetworkDto) => {
  const networkRepository = getRepository(Network);
  const network = await networkRepository.findOne({
    id,
  });
  if (network) {
    const updatedNetwork = { ...network, ...updateNetworkDto } as Network;
    await networkRepository.save(updatedNetwork);
  }
};

export const deleteNetwork = (id: Network['id']) => {
  return getRepository(Network).delete({ id });
};
