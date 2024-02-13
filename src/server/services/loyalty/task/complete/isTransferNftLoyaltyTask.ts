import { Interface } from 'ethers';
import { LoyaltyTask } from '../../../../../db/entity';
import { Networks } from '../../../../../db/types/interfaces/blockchain.types';
import { TransferNFTTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';
import { blockchainService } from '../../../blockchain/blockchain';

export const isTransferNftLoyaltyTask = async (
  wallet: string,
  loyaltyTask: LoyaltyTask,
): Promise<{ status: boolean }> => {
  const body = loyaltyTask.body as TransferNFTTaskBody;
  const chainId = body.chainId as Networks.WhiteBit;
  const contractAbi = body.abi;
  const eventName = body.eventName;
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
