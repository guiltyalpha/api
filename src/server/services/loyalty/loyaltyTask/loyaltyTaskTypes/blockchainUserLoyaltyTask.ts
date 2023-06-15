import { LoyaltyTask } from '../../../../../db/entity';
import { blockchainService } from '../../../blockchain.service';
import { BlockchainUserTaskBody } from '../../../../types/interfaces/loyalty/tasks';

export const isBlockchainUserLoyaltyTask = async (wallet: string, loyaltyTask: LoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as BlockchainUserTaskBody;

  const walletTransactions = await blockchainService.getTransactionCount({
    wallet,
    chainId: loyaltyTaskBody.chainId,
  });

  if (!(walletTransactions >= loyaltyTaskBody.minTransactions))
    throw new Error(
      `Not enough blockchain transactions. Your wallet: ${wallet}, your transactions: ${walletTransactions}`,
    );
  return true;
};
