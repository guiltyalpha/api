import { ethers } from 'ethers';
import { constants } from '../../../config/constants';
import { NotFoundError, NotFoundErrorKeys } from '../../../errors/NotFoundError';
import { InternalServerError, InternalServerErrorKeys } from '../../../errors';
import { alphaTreasuryAbi } from '../../../config/abiConstants';

export const getErc20Hash = async (tokenAddress: string, chainId: string, amount: number) => {
  const network = constants.blockchain[chainId];
  if (!network) throw new NotFoundError(NotFoundErrorKeys.NotFound, `Network with id ${chainId} not implemented`);

  try {
    const provider = new ethers.JsonRpcProvider(network.rpcUrl);
    const contract = new ethers.Contract(network.treasuryContract, alphaTreasuryAbi, provider);
    const messageHash = await contract.getERC20Hash(tokenAddress, `${amount}`);
    return messageHash;
  } catch (error) {
    throw new InternalServerError(InternalServerErrorKeys.Default, 'Error fetching getERC20RewardHash');
  }
};

export const getAdditionHash = async (chainId: string, questId: number, rewardHash: string, rewardIds: number[]) => {
  const network = constants.blockchain[chainId];
  if (!network) throw new NotFoundError(NotFoundErrorKeys.NotFound, `Network with id ${chainId} not implemented`);
  try {
    const provider = new ethers.JsonRpcProvider(network.rpcUrl);
    const contract = new ethers.Contract(network.treasuryContract, alphaTreasuryAbi, provider);
    const messageHash = await contract.getAdditionHash(questId, rewardIds, rewardHash);
    return messageHash;
  } catch (error) {
    throw new InternalServerError(InternalServerErrorKeys.Default, 'Error fetching getVerificationHash');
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
    throw new InternalServerError(InternalServerErrorKeys.Default, 'Error fetching getRewardVerified');
  }
};
