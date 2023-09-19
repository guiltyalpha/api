import { ethers } from 'ethers';
import { constants } from '../../config/constants';
import { NotFoundError, NotFoundErrorKeys } from '../../errors/NotFoundError';
import { InternalServerError, InternalServerErrorKeys } from '../../errors';
import { alphaTreasuryAbi } from '../../config/abiConstants';

export const getErc20Hash = async (tokenAddress: string, chainId: string, amount: number) => {
  const network = constants.blockchain[chainId];
  if (!network) throw new NotFoundError(NotFoundErrorKeys.NotFound, `Network with id ${chainId} not implemented`);

  try {
    const provider = new ethers.JsonRpcProvider(network.rpcUrl);
    const contract = new ethers.Contract(tokenAddress, alphaTreasuryAbi, provider);
    const messageHash = await contract.getERC20RewardHash(tokenAddress, amount);
    return messageHash;
  } catch (error) {
    console.log(error);
    throw new InternalServerError(InternalServerErrorKeys.Default, 'Error fetching getMessageHash');
  }
};

export const getMessageHash = async (
  contractAddress: string,
  chainId: string,
  questId: number,
  mintNFTsHash: string,
  rewardIds: number[],
) => {
  const network = constants.blockchain[chainId];
  if (!network) throw new NotFoundError(NotFoundErrorKeys.NotFound, `Network with id ${chainId} not implemented`);
  try {
    const provider = new ethers.JsonRpcProvider(network.rpcUrl);
    const contract = new ethers.Contract(contractAddress, alphaTreasuryAbi, provider);
    const messageHash = await contract.getVerificationHash(questId, rewardIds, mintNFTsHash);
    return messageHash;
  } catch (error) {
    console.log(error);
    throw new InternalServerError(InternalServerErrorKeys.Default, 'Error fetching getMessageHash');
  }
};

export const getRewardVerified = async (
  contractAddress: string,
  chainId: string,
  rewardIds: number[],
): Promise<boolean[]> => {
  const network = constants.blockchain[chainId];
  if (!network) throw new NotFoundError(NotFoundErrorKeys.NotFound, `Network with id ${chainId} not implemented`);
  try {
    const provider = new ethers.JsonRpcProvider(network.rpcUrl);
    const contract = new ethers.Contract(contractAddress, alphaTreasuryAbi, provider);
    const rewardStatuses = await contract.getRewardStatuses(rewardIds);
    return rewardStatuses;
  } catch (error) {
    console.log(error);
    throw new InternalServerError(InternalServerErrorKeys.Default, 'Error fetching getRewardVerified');
  }
};
