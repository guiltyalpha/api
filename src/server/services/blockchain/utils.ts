import { ethers } from 'ethers';
import { constants } from '../../config/constants';
import { InternalServerError, InternalServerErrorKeys } from '../../errors';
import { NotFoundError, NotFoundErrorKeys } from '../../errors/NotFoundError';

export const getName = async (contractAddress: string, chainId: string) => {
  const network = constants.blockchain[chainId];

  if (!network) throw new NotFoundError(NotFoundErrorKeys.NotFound, `Network with id ${chainId} not implemented`);

  try {
    const provider = new ethers.JsonRpcProvider(network.rpcUrl);
    const contract = new ethers.Contract(contractAddress, tokenContractAbi, provider);
    const result = await contract.name();

    return result as string;
  } catch (error) {
    throw new InternalServerError(InternalServerErrorKeys.Default, 'Error fetching name');
  }
};

export const getSymbol = async (contractAddress: string, chainId: string) => {
  const network = constants.blockchain[chainId];

  if (!network) throw new NotFoundError(NotFoundErrorKeys.NotFound, `Network with id ${chainId} not implemented`);

  try {
    const provider = new ethers.JsonRpcProvider(network.rpcUrl);
    const contract = new ethers.Contract(contractAddress, tokenContractAbi, provider);
    const result = await contract.symbol();

    return result as string;
  } catch (error) {
    throw new InternalServerError(InternalServerErrorKeys.Default, 'Error fetching symbol');
  }
};

export const getDecimals = async (contractAddress: string, chainId: string) => {
  const network = constants.blockchain[chainId];

  if (!network) throw new NotFoundError(NotFoundErrorKeys.NotFound, `Network with id ${chainId} not implemented`);

  try {
    const provider = new ethers.JsonRpcProvider(network.rpcUrl);
    const contract = new ethers.Contract(contractAddress, tokenContractAbi, provider);
    const result = await contract.decimals();

    return result as number;
  } catch (error) {
    throw new InternalServerError(InternalServerErrorKeys.Default, 'Error fetching decimals');
  }
};

const tokenContractAbi = [
  {
    constant: true,
    inputs: [],
    name: 'name',
    outputs: [{ name: '', type: 'string' }],
    payable: false,
    stateMutability: 'view',
    type: 'function',
  },
  {
    constant: true,
    inputs: [],
    name: 'symbol',
    outputs: [{ name: '', type: 'string' }],
    payable: false,
    stateMutability: 'view',
    type: 'function',
  },
  {
    constant: true,
    inputs: [],
    name: 'decimals',
    outputs: [{ name: '', type: 'uint256' }],
    payable: false,
    stateMutability: 'view',
    type: 'function',
  },
];
