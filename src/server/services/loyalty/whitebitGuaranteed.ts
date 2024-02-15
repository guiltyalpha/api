import { ethers } from 'ethers';
import { constants } from '../../config/constants';
import { Networks } from '../../../db/types/interfaces/blockchain.types';
import { loyaltyProjectModel, walletUserModel } from '../../../db/models';
import { BadRequestError, BadRequestErrorKeys } from '../../errors';
import { isCompletedAllTasksInQuest } from './taskProgress';
import { createWalletClient, hexToSignature, http } from 'viem';
import { getConfig } from '../../config';
import { privateKeyToAccount } from 'viem/accounts';
const { CONTRACT_PRIVATE_KEY } = getConfig();
export const isWhitebitGuaranteedClaimed = async (
  loyaltyProjectsLinkTitle: string,
  investorId: number,
): Promise<boolean> => {
  const loyaltyProject = (await loyaltyProjectModel.getByLinkTitle(loyaltyProjectsLinkTitle))[0];
  const walletUser = await walletUserModel.getByInvestorId(investorId);

  if (!walletUser) {
    throw new BadRequestError(BadRequestErrorKeys.NotValidDataProvided, 'User does not have a wallet');
  }

  const provider = new ethers.JsonRpcProvider(constants.blockchain[Networks.WhiteBit].rpcUrl);
  const contract = new ethers.Contract(
    loyaltyProject.metadata.contractAddress,
    loyaltyProject.metadata.contractAbi,
    provider,
  );

  const isMinted: boolean = await contract.isMintedByAddress(walletUser.address);
  return isMinted;
};

export const mintWhitebitGuaranteed = async (loyaltyProjectsLinkTitle: string, investorId: number): Promise<any> => {
  const loyaltyProject = (await loyaltyProjectModel.getByLinkTitle(loyaltyProjectsLinkTitle))[0];
  const walletUser = await walletUserModel.getByInvestorId(investorId);

  if (!walletUser) {
    throw new BadRequestError(BadRequestErrorKeys.NotValidDataProvided, 'User does not have a wallet');
  }

  await isCompletedAllTasksInQuest(investorId, loyaltyProject.id);
  const walletClient = createWalletClient({
    account: privateKeyToAccount(`0x${CONTRACT_PRIVATE_KEY}`),
    transport: http(),
  });

  const signature = await walletClient.signMessage({
    message: `\x19Ethereum Signed Message:\n40${loyaltyProject.metadata.contractAddress}${walletUser.address}`,
  });

  return await hexToSignature(signature);
};
