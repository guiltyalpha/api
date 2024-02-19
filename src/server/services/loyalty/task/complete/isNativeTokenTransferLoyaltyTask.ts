import { LoyaltyTask } from '../../../../../db/entity';
import { Networks } from '../../../../../db/types/interfaces/blockchain.types';
import { NativeTokenTransferTaskBody, TransferNFTTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';
import { blockchainService } from '../../../blockchain/blockchain';
import { BadRequestError, BadRequestErrorKeys, NotFoundError, NotFoundErrorKeys } from '../../../../errors';
import { constants } from '../../../../config/constants';
import { ethers } from 'ethers';
import { createPublicClient, createWalletClient, erc20Abi, http, transactionType } from 'viem';

export const isNativeTokenTransferLoyaltyTask = async (
  walletFrom: string,
  loyaltyTask: LoyaltyTask,
  requestBody: Record<string, string>,
): Promise<{ status: boolean }> => {
  const metadata = loyaltyTask.body as NativeTokenTransferTaskBody;
  const network = constants.blockchain[metadata.chainId];
  if (!network.viemNetwork) {
    throw new BadRequestError(BadRequestErrorKeys.NotValidParameter, 'Method getEvents is not avalable for this chain');
  }

  if (!network) {
    throw new NotFoundError(NotFoundErrorKeys.NotFound, `Network with id ${metadata.chainId} not implemented`);
  }
  const publicClient = createPublicClient({
    chain: network.viemNetwork,
    transport: http(network.rpcUrl),
  });

  const transaction = await publicClient.getTransaction({
    hash: requestBody.transactionHash as `0x${string}`,
  });

  if (
    transaction.from.toLowerCase() == walletFrom.toLowerCase() &&
    transaction.to.toLowerCase() == metadata.addressTo.toLowerCase() &&
    Number(transaction.value) >= metadata.amount
  ) {
    return {
      status: true,
    };
  }

  return {
    status: false,
  };
};
