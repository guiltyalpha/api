import { Interface } from 'ethers';
import { LoyaltyTask } from '../../../../../db/entity';
import { Networks } from '../../../../../db/types/interfaces/blockchain.types';
import { TransferNFTTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';
import { blockchainService } from '../../../blockchain/blockchain';

export const isTransferNftLoyaltyTask = async (
  wallet: string,
  loyaltyTask: LoyaltyTask,
  requestBody,
): Promise<{ status: boolean }> => {
  //!!
  console.log(requestBody);
  //!!
  const body = loyaltyTask.body as TransferNFTTaskBody;
  const chainId = body.chainId as Networks.WhiteBit;
  //TODO: contractAbi from constants
  const contractAbi = [];
  const eventName = 'Transfer';
  const contractAddress = body.contractAddress;

  const contractInterface = new Interface(contractAbi);

  const events = await blockchainService.getEvents(contractAddress, chainId, {} as any, {
    eventName,
    args: { from: wallet },
  });

  const status = events.length ? true : false;

  return {
    status,
  };
};
