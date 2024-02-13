import { Interface } from 'ethers';
import { LoyaltyTask } from '../../../../../db/entity';
import { Networks } from '../../../../../db/types/interfaces/blockchain.types';
import { MintNFTTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';
import { blockchainService } from '../../../blockchain/blockchain';

export const isMintNftLoyaltyTask = async (wallet: string, loyaltyTask: LoyaltyTask): Promise<{ status: boolean }> => {
  const body = loyaltyTask.body as MintNFTTaskBody;
  const chainId = body.chainId as Networks.WhiteBit;
  const contractAbi = body.abi;
  const eventName = body.eventName;
  const contractAddress = body.contractAddress;

  const events = await blockchainService.getEvents(contractAddress, chainId, {} as any, {
    eventName,
    args: { owner: wallet },
  });

  const status = events.length > 0 ? true : false;

  return {
    status,
  };
};
