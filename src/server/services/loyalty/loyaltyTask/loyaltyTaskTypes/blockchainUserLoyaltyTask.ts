import { LoyaltyTask } from '../../../../../db/entity';
import { blockchainService } from '../../../blockchain.service';
import { BlockchainUserTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';
import { BadRequestError, BadRequestErrorKeys } from '../../../../errors';

export const isBlockchainUserLoyaltyTask = async (wallet: string, loyaltyTask: LoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as BlockchainUserTaskBody;

  const walletTransactions = await blockchainService.getTransactionCount({
    wallet,
    chainId: loyaltyTaskBody.chainId,
  });

  if (!(walletTransactions >= loyaltyTaskBody.minTransactions))
    throw new BadRequestError(
      BadRequestErrorKeys.NotValidDataProvided,
      `Not enough blockchain transactions. Your wallet: ${wallet}, your transactions: ${walletTransactions}`,
    );
  return true;
};
