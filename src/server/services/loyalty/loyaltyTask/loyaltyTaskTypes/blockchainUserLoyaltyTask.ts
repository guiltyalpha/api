/* eslint-disable no-constant-condition */
import { LoyaltyTask } from '../../../../../db/entity';
import { blockchainService } from '../../../blockchain/blockchain';
import { BlockchainUserTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';
import { BadRequestError, BadRequestErrorKeys } from '../../../../errors';

export const isBlockchainUserLoyaltyTask = async (wallet: string, loyaltyTask: LoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as BlockchainUserTaskBody;
  const transactionCount = await blockchainService.getTransactionCount(wallet, loyaltyTaskBody.chainId);

  if (!transactionCount || !(transactionCount >= loyaltyTaskBody.minTransactions))
    throw new BadRequestError(
      BadRequestErrorKeys.NotValidDataProvided,
      `Not enough blockchain transactions. Your wallet: ${wallet}, your transactions: ${transactionCount}`,
    );

  return {
    status: true,
    json: { wallet, transactionCount },
  };
};
