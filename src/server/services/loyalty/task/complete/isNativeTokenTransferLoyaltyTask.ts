import { LoyaltyTask } from '../../../../../db/entity';
import { Networks } from '../../../../../db/types/interfaces/blockchain.types';
import { TransferNFTTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';
import { blockchainService } from '../../../blockchain/blockchain';
import { BadRequestError, BadRequestErrorKeys } from '../../../../errors';

export const isNativeTokenTransferLoyaltyTask = async (
  wallet: string,
  loyaltyTask: LoyaltyTask,
  requestBody: Record<string, any>,
): Promise<{ status: boolean }> => {
  const body = loyaltyTask.body as any;
  const chainId = body.chainId as Networks.WhiteBit;
  const contractAbi = body.abi;
  const contractAddress = body.contractAddress;


  const status = events.length > 0 ? true : false;

  return {
    status,
  };
};
