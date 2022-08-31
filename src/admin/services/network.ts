import { getRepository } from 'typeorm';
import { Network } from '../../db/entity/Network';
import { WrongParameterError } from '../errors';
import { CreateNetworkDto, UpdateNetworkDto } from '../types/dto/NetworkDto';

export const getNetworks = async () => {
  return getRepository(Network).find();
};

export const createNetwork = async (createNetworkDto: CreateNetworkDto) => {
  const network = new Network();

  network.chainId = createNetworkDto.chainId;
  network.icon = createNetworkDto.icon;
  network.networkName = createNetworkDto.networkName;
  network.rpcUrl = createNetworkDto.rpcUrl;
  network.blockExplorerName = createNetworkDto.blockExplorerName;
  network.blockExplorerUrl = createNetworkDto.blockExplorerUrl;
  network.currencyName = createNetworkDto.currencyName;
  network.currencySymbol = createNetworkDto.currencySymbol;
  network.currencyDecimals = createNetworkDto.currencyDecimals;
  network.isTestNet = createNetworkDto.isTestNet;

  const savedNetwork = await getRepository(Network).save(network);
  return savedNetwork.id;
};

export const updateNetwork = async (id: Network['id'], updateNetworkDto: UpdateNetworkDto) => {
  const networkRepository = getRepository(Network);
  const network = await networkRepository.findOne({
    id,
  });

  if (!network) throw new WrongParameterError(`network doesn't exist`);

  const updatedNetwork = { ...network, ...updateNetworkDto } as Network;
  await networkRepository.save(updatedNetwork);
};

export const deleteNetwork = async (id: Network['id']) => {
  const network = await getRepository(Network).findOne(id);

  if (!network) throw new WrongParameterError(`network doesn't exist`);

  return getRepository(Network).delete({ id });
};
