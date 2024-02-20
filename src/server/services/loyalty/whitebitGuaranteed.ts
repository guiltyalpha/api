import { ethers } from 'ethers';
import { constants } from '../../config/constants';
import { Networks } from '../../../db/types/interfaces/blockchain.types';
import { loyaltyProjectModel, walletUserModel } from '../../../db/models';
import { BadRequestError, BadRequestErrorKeys } from '../../errors';
import { isCompletedAllTasksInQuest } from './taskProgress';
import { Hex, hexToBytes, bytesToHex } from 'viem';
import { getConfig } from '../../config';
import Web3 from 'web3';
const { CONTRACT_PRIVATE_KEY } = getConfig();

const w3 = new Web3();

export const isWhitebitGuaranteedClaimed = async (
  loyaltyProjectsLinkTitle: string,
  investorId: number,
): Promise<boolean> => {
  const loyaltyProject = await loyaltyProjectModel.getByLinkTitle(loyaltyProjectsLinkTitle);
  const walletUser = await walletUserModel.getByInvestorId(investorId);

  if (!walletUser) {
    throw new BadRequestError(BadRequestErrorKeys.NotValidDataProvided, 'User does not have a wallet');
  }

  if (!loyaltyProject) {
    throw new BadRequestError(
      BadRequestErrorKeys.NotValidDataProvided,
      `loyaltyProject questLinkTitle: ${loyaltyProjectsLinkTitle} is not found`,
    );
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
  const loyaltyProject = await loyaltyProjectModel.getByLinkTitle(loyaltyProjectsLinkTitle);
  const walletUser = await walletUserModel.getByInvestorId(investorId);

  if (!walletUser) {
    throw new BadRequestError(BadRequestErrorKeys.NotValidDataProvided, 'User does not have a wallet');
  }

  const isCompletedAllTasks = await isCompletedAllTasksInQuest(investorId, loyaltyProject.id);

  if (!isCompletedAllTasks) {
    throw new BadRequestError(BadRequestErrorKeys.NotValidDataProvided, 'All tasks are not completed');
  }

  const account = await w3.eth.accounts.privateKeyToAccount(CONTRACT_PRIVATE_KEY);

  const addressesBytesArray = new Uint8Array(40);
  addressesBytesArray.set(hexToBytes(<Hex>loyaltyProject.metadata.contractAddress));
  addressesBytesArray.set(hexToBytes(<Hex>walletUser.address), 20);

  const message = bytesToHex(addressesBytesArray);

  const signature = account.sign(message);

  return {
    r: signature.r,
    s: signature.s,
    v: Number(signature.v),
  };
};
