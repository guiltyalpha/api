import { ethers } from 'ethers';
import { getContractABI } from '.';
import { constants } from '../../config/constants';
import { NotFoundError, NotFoundErrorKeys } from '../../errors/NotFoundError';
import { InternalServerError, InternalServerErrorKeys } from '../../errors';

export const getTotalSupply = async (contractAddress: string, chainId: string) => {
  const network = constants.blockchain[chainId];
  if (!network) throw new NotFoundError(NotFoundErrorKeys.NotFound, `Network with id ${chainId} not implemented`);
  const abi = await getContractABI('0xC75cBaa282c6f2d005AA19589f900F00535D645F', '0x5');
  console.log('abi', abi);
  try {
    const provider = new ethers.JsonRpcProvider(network.rpcUrl);
    const contract = new ethers.Contract(contractAddress, abi, provider);
    const result = await contract.getTotalSupply();

    return result;
  } catch (error) {
    console.log(error);
    throw new InternalServerError(InternalServerErrorKeys.Default, 'Error fetching getTokenBalanceOfWallet');
  }
};
